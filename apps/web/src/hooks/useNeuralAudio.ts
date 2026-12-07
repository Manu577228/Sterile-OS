import { analyzeWav } from '../components/nova/wav-energy';
import { useState, useRef, useEffect, useCallback } from 'react';

import type { NeuralSpeech } from '../services/ai-service';

export function useNeuralAudio() {
  const [enabled, setEnabled] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState('');

  const [level, setLevel] = useState(0);
  const energyFrame = useRef(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);

  const stop = useCallback(() => {
    cancelAnimationFrame(energyFrame.current);
    setLevel(0);

    const audio = audioRef.current;

    audioRef.current = null;

    if (audio) {
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }

    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }

    setSpeaking(false);
  }, []);

  const play = useCallback(
    async (speech: NeuralSpeech) => {
      stop();
      setError('');

      if (!enabled) return;

      try {
        if (
          speech.contentType !== 'audio/wav' ||
          typeof speech.audioBase64 !== 'string' ||
          speech.audioBase64.length > 7000000
        ) {
          throw new Error('Invalid audio response.');
        }

        const binary = atob(speech.audioBase64);
        const bytes = new Uint8Array(binary.length);

        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }

        const blob = new Blob([bytes], { type: 'audio/wav' });

        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);

        urlRef.current = url;
        audioRef.current = audio;

        audio.onended = () => {
          if (audioRef.current === audio) {
            stop();
          }
        };

        audio.onerror = () => {
          if (audioRef.current === audio) {
            stop();
            setError('Nova audio playback failed.');
          }
        };

        try {
          await audio.play();

          if (audioRef.current === audio) {
            setSpeaking(true);

            const energy = analyzeWav(bytes);

            const tick = () => {
              if (audioRef.current !== audio) return;

              setLevel(audio.paused ? 0 : energy(audio.currentTime));

              energyFrame.current = requestAnimationFrame(tick);
            };

            tick();
          }
        } catch {
          if (audioRef.current === audio) {
            stop();
            setError('Audio playback blocked. Use Replay to listen.');
          }
        }
      } catch {
        stop();
        setError('Unable to decode neural audio.');
      }
    },
    [enabled, stop],
  );

  const toggle = useCallback(() => {
    if (enabled) stop();
    setEnabled((previous) => !previous);
  }, [enabled, stop]);

  useEffect(() => {
    return stop;
  }, [stop]);

  return {
    level,
    enabled,
    speaking,
    error,
    play,
    stop,
    toggle,
  };
}
