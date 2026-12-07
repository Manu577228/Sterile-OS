import { useState, useRef, useEffect, useCallback } from 'react';

import { interpretUtterance, type AIResponse } from '../services/ai-service';

import { formatAIResponse } from '../components/voice/format-ai-response';

export interface ConversationMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt: number;
  response?: AIResponse;
}

export function useVoicePlayground(workspaceId: string) {
  const [messages, setMessages] = useState<ConversationMessage[]>([]);

  const [latest, setLatest] = useState<AIResponse | null>(null);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setMessages([]);
    setLatest(null);
    setBusy(false);
    setError('');

    return () => {
      controllerRef.current?.abort();
      controllerRef.current = null;
    };
  }, [workspaceId]);

  const send = useCallback(
    async (utterance: string, voiceEnabled = true) => {
      const text = utterance.trim();

      if (!workspaceId || !text || text.length > 1000 || controllerRef.current) {
        return;
      }

      const controller = new AbortController();

      controllerRef.current = controller;

      setBusy(true);
      setError('');
      setLatest(null);

      setMessages((previous) => [
        ...previous.slice(-98),
        {
          id: crypto.randomUUID(),
          role: 'user',
          text,
          createdAt: Date.now(),
        },
      ]);

      try {
        const response = await interpretUtterance(
          workspaceId,
          text,
          controller.signal,
          voiceEnabled,
        );

        if (controller.signal.aborted || controllerRef.current !== controller) {
          return;
        }

        setLatest(response);

        setMessages((previous) => [
          ...previous.slice(-99),
          {
            id: crypto.randomUUID(),
            role: 'assistant',
            text: formatAIResponse(response),
            createdAt: Date.now(),
            response,
          },
        ]);
      } catch (failure) {
        if (!controller.signal.aborted) {
          setError(failure instanceof Error ? failure.message : 'AI request failed.');
        }
      } finally {
        if (controllerRef.current === controller) {
          controllerRef.current = null;
          setBusy(false);
        }
      }
    },
    [workspaceId],
  );

  const stop = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;
    setBusy(false);
  }, []);

  const clear = useCallback(() => {
    stop();
    setMessages([]);
    setLatest(null);
    setError('');
  }, [stop]);

  return {
    messages,
    latest,
    busy,
    error,
    send,
    stop,
    clear,
  };
}
