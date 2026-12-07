import { useState, useEffect, useRef, useCallback } from 'react';

import { io } from 'socket.io-client';
import { initial, type State } from '@sterile/core';

import { useWorkspace } from '../auth/WorkspaceProvider';

import {
  readWorkspaceState,
  executeWorkspaceCommand,
  type WorkspaceCommand,
} from '../auth/workspace-transactions';

import { canExecuteCommand } from '../auth/workspace-permissions';

export function useDemoSession() {
  const { workspace } = useWorkspace();

  const sessionId = workspace?.id ?? '';
  const role = workspace?.role;

  const [state, setState] = useState<State>(initial);
  const [online, setOnline] = useState(false);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>('');

  const stateRef = useRef<State>(state);
  const busyRef = useRef(false);
  const generation = useRef(0);

  const requestRef = useRef<AbortController | null>(null);

  const clearError = useCallback(() => {
    setError('');
  }, []);

  const applySnapshot = useCallback((snapshot: State) => {
    if (snapshot.revision < stateRef.current.revision) {
      return;
    }

    stateRef.current = snapshot;
    setState(snapshot);
    setReady(true);
  }, []);

  useEffect(() => {
    const currentGeneration = ++generation.current;

    const empty = initial();

    stateRef.current = empty;
    busyRef.current = false;

    setState(empty);
    setOnline(false);
    setReady(false);
    setBusy(false);
    setError('');

    if (!sessionId) return;

    const controller = new AbortController();

    let refreshing = false;
    const hostedDeployment = import.meta.env.PROD;

    async function refresh() {
      if (refreshing || controller.signal.aborted) return;

      refreshing = true;

      try {
        const snapshot = await readWorkspaceState(sessionId, controller.signal);

        if (!controller.signal.aborted && generation.current === currentGeneration) {
          applySnapshot(snapshot);
          if (hostedDeployment) {
            setOnline(true);
            setError('');
          }
        }
      } catch (failure) {
        if (!controller.signal.aborted) {
          setReady(false);
          if (hostedDeployment) setOnline(false);

          setError(
            failure instanceof Error ? failure.message : 'Workspace synchronization failed.',
          );
        }
      } finally {
        refreshing = false;
      }
    }

    const socket = hostedDeployment ? null : io('/workspace', {
      withCredentials: true,
      reconnection: true,
      timeout: 10000,
    });

    socket?.on('connect', () => {
      setOnline(true);
      void refresh();
    });

    socket?.on('disconnect', () => {
      setOnline(false);
      setReady(false);
    });

    socket?.on('connect_error', () => {
      setOnline(false);
      setReady(false);
      setError('Authenticated connection unavailable.');
    });

    socket?.on('workspace:changed', () => {
      void refresh();
    });

    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void refresh();
      }
    }, 5000);

    void refresh();

    return () => {
      generation.current++;
      controller.abort();

      requestRef.current?.abort();
      requestRef.current = null;

      window.clearInterval(timer);
      socket?.removeAllListeners();
      socket?.disconnect();
    };
  }, [sessionId, applySnapshot]);

  const execute = useCallback(
    async (type: WorkspaceCommand) => {
      if (!sessionId || !online || !ready || busyRef.current) {
        return;
      }

      if (!canExecuteCommand(role, type)) {
        setError('Your assigned role cannot execute this command.');
        return;
      }

      const currentGeneration = generation.current;

      const controller = new AbortController();
      requestRef.current = controller;

      busyRef.current = true;
      setBusy(true);
      setError('');

      const requestKey = crypto.randomUUID();
      const expectedVersion = stateRef.current.revision;

      try {
        const snapshot = await executeWorkspaceCommand(
          sessionId,
          type,
          expectedVersion,
          requestKey,
          controller.signal,
        );

        if (!controller.signal.aborted && generation.current === currentGeneration) {
          applySnapshot(snapshot);
        }
      } catch (failure) {
        if (!controller.signal.aborted && generation.current === currentGeneration) {
          setError(failure instanceof Error ? failure.message : 'Command execution failed.');

          try {
            const snapshot = await readWorkspaceState(sessionId, controller.signal);

            if (!controller.signal.aborted && generation.current === currentGeneration) {
              applySnapshot(snapshot);
            }
          } catch {
            if (!controller.signal.aborted) {
              setReady(false);
            }
          }
        }
      } finally {
        if (requestRef.current === controller) {
          requestRef.current = null;
          busyRef.current = false;
          setBusy(false);
        }
      }
    },
    [sessionId, role, online, ready, applySnapshot],
  );

  return {
    state,
    sessionId,
    online,
    ready,
    busy,
    error,
    execute,
    clearError,
    role,
    canExecute: (type: WorkspaceCommand) => canExecuteCommand(role, type),
  };
}
