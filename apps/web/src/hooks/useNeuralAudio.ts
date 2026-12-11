import { analyzeWav } from '../components/nova/wav-energy';
import { useState, useRef, useEffect, useCallback } from 'react';

import type { NeuralSpeech } from '../services/ai-service';

export function useNeuralAudio() {
  const [enabled, setEnabled] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState('');

  const [level, setLevel] = useState(0);
  const energyFrame = useRef(0);

  const videoRef = useRef<HTMLVideoElement>(null);
  const videoGeneration = useRef(0);
  const [videoPlaying, setVideoPlaying] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const stop = useCallback(() => {
    videoGeneration.current += 1;
    const video = videoRef.current;
    if (video?.hasAttribute('src')) {
      video.onended = null;
      video.onerror = null;
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
    setVideoPlaying(false);
    const utterance = utteranceRef.current;
    utteranceRef.current = null;
    if (utterance) {
      utterance.onstart = null;
      utterance.onend = null;
      utterance.onerror = null;
      window.speechSynthesis.cancel();
    }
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
        if (speech.provider === 'avni' && speech.recorded && speech.contentType === 'audio/mpeg') {
          const url = speech.audioUrl;
          if (!url || !/^\/nova\/avni\/(capture|correct|verify|confirm|dispatch|acknowledge|query|clarification|catalog|forbidden|rejected)\.mp3$/.test(url)) {
            throw new Error('Invalid Avni audio path.');
          }
          const video = videoRef.current;
          if (video && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            const generation = videoGeneration.current;
            let started = false;
            let timer: number | undefined;
            try {
              video.src = url.replace('/nova/avni/', '/nova/videos/').replace(/\.mp3$/, '.mp4');
              video.muted = false;
              video.loop = false;
              video.onended = () => {
                if (videoGeneration.current === generation) stop();
              };
              video.onerror = () => {
                if (videoGeneration.current === generation && started) {
                  stop();
                  setError('Nova video playback interrupted. Text remains available; try Replay.');
                }
              };
              await Promise.race([
                video.play(),
                new Promise<never>((_, reject) => {
                  timer = window.setTimeout(() => reject(new Error('Video startup timed out')), 6000);
                }),
              ]);
              if (videoGeneration.current !== generation) return;
              started = true;
              setVideoPlaying(true);
              setSpeaking(true);
              setLevel(0.2);
              return;
            } catch {
              if (videoGeneration.current !== generation) return;
              video.onended = null;
              video.onerror = null;
              video.pause();
              video.removeAttribute('src');
              video.load();
              // Missing/unsupported assets or blocked video: keep existing Avni audio.
            } finally {
              window.clearTimeout(timer);
            }
          }
          const audio = new Audio(url);
          audioRef.current = audio;
          audio.onended = () => { if (audioRef.current === audio) stop(); };
          audio.onerror = () => {
            if (audioRef.current === audio) {
              stop();
              setError('Avni recording unavailable. Text response remains available.');
            }
          };
          try {
            await audio.play();
            if (audioRef.current === audio) {
              setSpeaking(true);
              setLevel(0.2);
            }
          } catch {
            if (audioRef.current === audio) {
              stop();
              setError('Avni playback failed or was blocked. Try Replay.');
            }
          }
          return;
        }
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

  const speakText = useCallback((text: string) => {
    stop();
    setError('');
    if (!enabled || !text.trim()) return;
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      setError('Browser voice unavailable. Text response remains available.');
      return;
    }
    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-IN';
      utterance.rate = 0.95;
      // Prefer a local voice; never send synthetic workspace details to a remote voice service.
      const voices = window.speechSynthesis.getVoices().filter(v => v.localService);
      const selected = voices.find(v => v.lang === 'en-IN') ?? voices.find(v => v.lang.startsWith('en'));
      if (!selected) {
        setError('No local English voice available. Text response remains available.');
        return;
      }
      utterance.voice = selected;
      utteranceRef.current = utterance;
      utterance.onstart = () => {
        if (utteranceRef.current === utterance) { setSpeaking(true); setLevel(0.2); }
      };
      utterance.onend = () => { if (utteranceRef.current === utterance) stop(); };
      utterance.onerror = () => {
        if (utteranceRef.current === utterance) {
          stop();
          setError('Browser playback unavailable. Try Replay.');
        }
      };
      window.speechSynthesis.speak(utterance);
    } catch {
      stop();
      setError('Browser voice unavailable. Text response remains available.');
    }
  }, [enabled, stop]);

  const toggle = useCallback(() => {
    if (enabled) stop();
    setEnabled((previous) => !previous);
  }, [enabled, stop]);

  useEffect(() => {
    return stop;
  }, [stop]);

  return {
    videoRef,
    videoPlaying,
    level,
    enabled,
    speaking,
    error,
    play,
    speakText,
    stop,
    toggle,
  };
}
