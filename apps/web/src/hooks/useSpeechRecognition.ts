import { useState, useRef, useEffect, useCallback } from 'react';

interface RecognitionResult {
  isFinal: boolean;
  0: {
    transcript: string;
    confidence: number;
  };
}

interface RecognitionEvent {
  resultIndex: number;
  results: ArrayLike<RecognitionResult>;
}

interface BrowserRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;

  onstart: (() => void) | null;
  onend: (() => void) | null;

  onerror: ((event: { error: string }) => void) | null;

  onresult: ((event: RecognitionEvent) => void) | null;

  start(): void;
  stop(): void;
  abort(): void;
}

type RecognitionConstructor = new () => BrowserRecognition;

function getRecognition() {
  const browser = window as unknown as {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  };

  return browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
}

export function useSpeechRecognition() {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interim, setInterim] = useState('');
  const [error, setError] = useState('');

  const recognitionRef = useRef<BrowserRecognition | null>(null);

  const supported = Boolean(getRecognition());

  const cancel = useCallback(() => {
    const recognition = recognitionRef.current;

    recognitionRef.current = null;

    if (recognition) {
      recognition.onstart = null;
      recognition.onend = null;
      recognition.onerror = null;
      recognition.onresult = null;
      recognition.abort();
    }

    setListening(false);
    setInterim('');
  }, []);

  const start = useCallback(() => {
    const Constructor = getRecognition();

    if (!Constructor) {
      setError('Speech recognition is unavailable in this browser.');
      return;
    }

    if (recognitionRef.current) return;

    setError('');
    setTranscript('');
    setInterim('');

    const recognition = new Constructor();

    recognition.lang = 'en-IN';
    recognition.continuous = true;
    recognition.interimResults = true;

    recognitionRef.current = recognition;

    recognition.onstart = () => {
      if (recognitionRef.current !== recognition) return;
      setListening(true);
    };

    recognition.onresult = (event) => {
      if (recognitionRef.current !== recognition) return;

      let finalText = '';
      let interimText = '';

      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0].transcript;

        if (result.isFinal) {
          finalText += text + ' ';
        } else {
          interimText += text + ' ';
        }
      }

      setTranscript(finalText.trim());
      setInterim(interimText.trim());
    };

    recognition.onerror = (event) => {
      if (recognitionRef.current !== recognition) return;

      setError(
        event.error === 'not-allowed'
          ? 'Microphone permission denied.'
          : `Speech recognition: ${event.error}`,
      );

      cancel();
    };

    recognition.onend = () => {
      if (recognitionRef.current !== recognition) return;

      recognitionRef.current = null;
      setListening(false);
      setInterim('');
    };

    try {
      recognition.start();
    } catch {
      cancel();
      setError('Unable to start microphone recognition.');
    }
  }, [cancel]);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  const clear = useCallback(() => {
    setTranscript('');
    setInterim('');
    setError('');
  }, []);

  useEffect(() => {
    return cancel;
  }, [cancel]);

  return {
    supported,
    listening,
    transcript,
    interim,
    error,
    start,
    stop,
    cancel,
    clear,
  };
}
