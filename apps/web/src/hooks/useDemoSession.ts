import { useState, useEffect, useRef, useCallback } from 'react';

import { io } from 'socket.io-client';

import { initial, type State, type Action } from '@sterile/core';

const api = import.meta.env.VITE_API_URL || '';

function getSessionId(): string {
  const existing = sessionStorage.getItem('sterile-demo');

  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  if (existing && uuidPattern.test(existing)) {
    return existing.toLowerCase();
  }

  const id = crypto.randomUUID();

  sessionStorage.setItem('sterile-demo', id);

  return id;
}

export function useDemoSession() {
  const [sessionId] = useState(getSessionId);

  const [state, setState] = useState<State>(initial);

  const [online, setOnline] = useState(false);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const busyRef = useRef(false);
  const onlineRef = useRef(false);
  const readyRef = useRef(false);
  const revisionRef = useRef(state.revision);

  const requestRef = useRef<AbortController | null>(null);

  const applySnapshot = useCallback((snapshot: State): boolean => {
    if (!snapshot || !Number.isSafeInteger(snapshot.revision) || snapshot.revision < 0) {
      return false;
    }

    // Never restore an older transaction snapshot.
    if (snapshot.revision < revisionRef.current) {
      return false;
    }

    revisionRef.current = snapshot.revision;

    setState(snapshot);

    return true;
  }, []);

  const clearError = useCallback(() => {
    setError('');
  }, []);

  useEffect(() => {
    let active = true;
    let connectionVersion = 0;
    let acceptedSnapshot = false;

    const socket = io(api || undefined, {
      reconnection: true,
    });

    function updateReady(value: boolean) {
      readyRef.current = value;
      setReady(value);
    }

    function handleState(snapshot: State) {
      if (!active || !socket.connected) return;

      if (applySnapshot(snapshot)) {
        acceptedSnapshot = true;
      }
    }

    async function handleConnect() {
      if (!active) return;

      const version = ++connectionVersion;

      onlineRef.current = true;
      setOnline(true);

      updateReady(false);
      setError('');

      acceptedSnapshot = false;

      try {
        const result = await socket.timeout(10000).emitWithAck('subscribe', sessionId);

        if (!active || version !== connectionVersion || !socket.connected) {
          return;
        }

        if (result?.ok !== true || result.sessionId !== sessionId || !acceptedSnapshot) {
          throw new Error('Unable to synchronize authoritative session');
        }

        updateReady(true);
      } catch {
        if (active && version === connectionVersion) {
          updateReady(false);

          setError('Session synchronization failed. Refresh the page to reconnect.');
        }
      }
    }

    function handleDisconnect() {
      if (!active) return;

      connectionVersion++;

      onlineRef.current = false;
      setOnline(false);

      updateReady(false);
    }

    function handleConnectionError() {
      if (!active) return;

      onlineRef.current = false;
      setOnline(false);

      updateReady(false);

      setError('Backend connection unavailable');
    }

    socket.on('state', handleState);
    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);

    socket.on('connect_error', handleConnectionError);

    return () => {
      active = false;

      connectionVersion++;

      onlineRef.current = false;
      readyRef.current = false;

      requestRef.current?.abort();

      socket.disconnect();
    };
  }, [sessionId, applySnapshot]);

  const execute = useCallback(
    async (type: Action['type']) => {
      if (busyRef.current || !onlineRef.current || !readyRef.current) {
        return;
      }

      busyRef.current = true;

      setBusy(true);
      setError('');

      const controller = new AbortController();

      requestRef.current = controller;

      // One key per logical user operation.
      const requestKey = crypto.randomUUID();

      const payload = JSON.stringify({
        type,
        expectedVersion: revisionRef.current,
      });

      async function send(): Promise<Response> {
        return fetch(`${api}/api/demo/${sessionId}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': requestKey,
          },
          body: payload,
          signal: controller.signal,
        });
      }

      try {
        let response: Response;

        try {
          response = await send();
        } catch (firstError) {
          if (controller.signal.aborted) {
            throw firstError;
          }

          // Retry using the SAME key and payload.
          response = await send();
        }

        const result = await response.json();

        if (controller.signal.aborted) return;

        if (!response.ok) {
          setError(result.error || 'Command rejected');

          return;
        }

        applySnapshot(result as State);
      } catch {
        if (!controller.signal.aborted) {
          readyRef.current = false;
          setReady(false);

          setError(
            'Command result uncertain. Refresh to synchronize before issuing another command.',
          );
        }
      } finally {
        if (requestRef.current === controller) {
          requestRef.current = null;

          busyRef.current = false;
          setBusy(false);
        }
      }
    },
    [sessionId, applySnapshot],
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
  };
}
