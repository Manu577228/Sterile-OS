import { useEffect, useRef, useState } from 'react';
import { initial, type State, type Action } from '@sterile/core';
import { io } from 'socket.io-client';

const API_URL = import.meta.env.VITE_API_URL || '';

function getSessionId(): string {
  const existing = sessionStorage.getItem('sterile-demo');

  if (existing) return existing;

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
  const revisionRef = useRef(state.revision);

  useEffect(() => {
    let active = true;
    let receivedEvent = 0;
    let connectionVersion = 0;

    const socket = io(API_URL || undefined);

    function applyState(next: State) {
      revisionRef.current = next.revision;
      setState(next);
    }

    socket.on('connect', async () => {
      if (!active) return;

      const connection = ++connectionVersion;
      const eventVersion = receivedEvent;

      setOnline(true);
      setReady(false);
      setError('');

      socket.emit('subscribe', sessionId);

      try {
        const response = await fetch(`${API_URL}/api/demo/${sessionId}`);

        if (!response.ok) {
          throw new Error('Unable to load demo session');
        }

        const data: State = await response.json();

        if (!active || connection !== connectionVersion) {
          return;
        }

        if (receivedEvent === eventVersion) {
          applyState(data);
        }

        setReady(true);
      } catch (cause) {
        if (active && connection === connectionVersion) {
          setError(cause instanceof Error ? cause.message : 'Session loading failed');
        }
      }
    });

    socket.on('state', (next: State) => {
      if (!active) return;

      receivedEvent++;

      applyState(next);
      setReady(true);
    });

    socket.on('disconnect', () => {
      connectionVersion++;

      if (!active) return;

      setOnline(false);
      setReady(false);
    });

    socket.on('connect_error', () => {
      if (!active) return;

      setOnline(false);
      setReady(false);
      setError('Backend connection unavailable');
    });

    return () => {
      active = false;
      socket.disconnect();
    };
  }, [sessionId]);

  async function execute(type: Action['type']) {
    if (!online || !ready || busyRef.current) {
      return;
    }

    busyRef.current = true;

    setBusy(true);
    setError('');

    const expectedVersion = revisionRef.current;

    try {
      const response = await fetch(`${API_URL}/api/demo/${sessionId}`, {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
        },

        body: JSON.stringify({
          type,
          expectedVersion,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Action could not be completed');
      }

      if (revisionRef.current === expectedVersion || revisionRef.current === data.revision) {
        revisionRef.current = data.revision;
        setState(data);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unexpected transaction error');
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  return {
    state,
    sessionId,
    online,
    ready,
    busy,
    error,
    execute,
    clearError: () => setError(''),
  };
}
