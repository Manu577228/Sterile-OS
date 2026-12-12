/*
 *  ╔══════════════════════════════════════════════════════════════════╗
 *  ║                                                                  ║
 *  ║   ███╗   ███╗ █████╗ ███╗   ██╗██╗   ██╗                         ║
 *  ║   ████╗ ████║██╔══██╗████╗  ██║██║   ██║                         ║
 *  ║   ██╔████╔██║███████║██╔██╗ ██║██║   ██║                         ║
 *  ║   ██║╚██╔╝██║██╔══██║██║╚██╗██║██║   ██║                         ║
 *  ║   ██║ ╚═╝ ██║██║  ██║██║ ╚████║╚██████╔╝                         ║
 *  ║   ╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝ ╚═════╝                          ║
 *  ║                                                                  ║
 *  ║                    PERSONAL PORTFOLIO                            ║
 *  ║                    Designed & Developed                          ║
 *  ║                                                                  ║
 *  ╠══════════════════════════════════════════════════════════════════╣
 *  ║                                                                  ║
 *  ║  AUTHOR    : Manu Bharadwaj                                      ║
 *  ║  GITHUB    : https://github.com/Manu577228                       ║
 *  ║  YOUTUBE   : https://www.youtube.com/@code-with-Bharadwaj        ║
 *  ║  PORTFOLIO : https://manu-bharadwaj-portfolio.vercel.app/        ║
 *  ║                                                                  ║
 *  ║  © 2026 Manu Bharadwaj. All rights reserved.                     ║
 *  ║                                                                  ║
 *  ╚══════════════════════════════════════════════════════════════════╝
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { analyzeWav } from '../components/nova/wav-energy';
import type { NeuralSpeech } from '../services/ai-service';

const AVNI = /^\/nova\/avni\/(capture|correct|verify|confirm|dispatch|acknowledge|query|clarification|catalog|forbidden|rejected)\.mp3$/;
const STEP = 1 / 30;
const envelopes = new Map<string, number[]>();

/** Loudness curve of a recording, decoded off to the side so playback is never rerouted. */
async function loadEnvelope(url: string) {
  if (envelopes.has(url)) return;
  try {
    const data = await (await fetch(url)).arrayBuffer();
    const buffer = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(data);
    const samples = buffer.getChannelData(0);
    const size = Math.floor(buffer.sampleRate * STEP);
    const rms: number[] = [];
    for (let i = 0; i < samples.length; i += size) {
      const part = samples.subarray(i, i + size);
      rms.push(Math.sqrt(part.reduce((sum, v) => sum + v * v, 0) / part.length));
    }
    const peak = rms.reduce((a, b) => Math.max(a, b), 0.001);
    envelopes.set(url, rms.map(v => Math.min(1, (v / peak) * 1.15)));
  } catch {
    // A gentle synthetic pulse is used instead.
  }
}

const wobble = (t: number) => 0.3 + 0.2 * Math.sin(t * 11) * Math.sin(t * 3.1);

function release(media: HTMLMediaElement) {
  media.onended = null;
  media.onerror = null;
  media.pause();
  media.removeAttribute('src');
  media.load();
}

export function useNeuralAudio() {
  const [enabled, setEnabled] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [level, setLevel] = useState(0);
  const [error, setError] = useState('');

  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const generation = useRef(0);
  const frame = useRef(0);
  const outro = useRef<number | undefined>(undefined);

  const settle = useCallback(() => {
    cancelAnimationFrame(frame.current);
    setSpeaking(false);
    setVideoPlaying(false);
    setLevel(0);
  }, []);

  const stop = useCallback(() => {
    generation.current += 1;
    window.clearTimeout(outro.current);
    settle();
    if (utteranceRef.current) {
      utteranceRef.current = null;
      window.speechSynthesis.cancel();
    }
    if (videoRef.current?.hasAttribute('src')) release(videoRef.current);
    if (audioRef.current) release(audioRef.current);
    audioRef.current = null;
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
  }, [settle]);

  /** Drives `level` from the playback clock, about 24 times a second. */
  const pulse = useCallback((clock: () => number, energy: (t: number) => number) => {
    cancelAnimationFrame(frame.current);
    let last = 0;
    const tick = (now: number) => {
      if (now - last > 40) {
        last = now;
        setLevel(energy(clock()));
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, []);

  const playAvni = useCallback(async (url: string, id: number) => {
    void loadEnvelope(url);
    const energy = (t: number) => {
      const curve = envelopes.get(url);
      return curve ? curve[Math.floor(t / STEP)] ?? 0 : wobble(t);
    };
    const current = () => generation.current === id;
    const video = videoRef.current;

    if (video && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      let timer: number | undefined;
      let started = false;
      try {
        video.src = url.replace('/nova/avni/', '/nova/videos/').replace(/\.mp3$/, '.mp4');
        video.muted = false;
        video.loop = false;
        // Hold the last frame while it fades back to the idle loop, then free it.
        video.onended = () => {
          if (!current()) return;
          settle();
          outro.current = window.setTimeout(() => { if (current()) release(video); }, 400);
        };
        video.onerror = () => {
          if (!current() || !started) return;
          stop();
          setError('Nova video playback interrupted. Text remains available; try Replay.');
        };
        await Promise.race([
          video.play(),
          new Promise<never>((_, reject) => { timer = window.setTimeout(() => reject(new Error('Video startup timed out')), 6000); }),
        ]);
        if (!current()) return;
        started = true;
        setVideoPlaying(true);
        setSpeaking(true);
        pulse(() => video.currentTime, energy);
        return;
      } catch {
        if (!current()) return;
        release(video);
      } finally {
        window.clearTimeout(timer);
      }
    }

    const audio = new Audio(url);
    audioRef.current = audio;
    audio.onended = () => { if (current()) stop(); };
    audio.onerror = () => {
      if (!current()) return;
      stop();
      setError('Avni recording unavailable. Text response remains available.');
    };
    try {
      await audio.play();
      if (!current()) return;
      setSpeaking(true);
      pulse(() => audio.currentTime, energy);
    } catch {
      if (!current()) return;
      stop();
      setError('Avni playback failed or was blocked. Try Replay.');
    }
  }, [pulse, settle, stop]);

  const play = useCallback(async (speech: NeuralSpeech) => {
    stop();
    setError('');
    if (!enabled) return;
    const id = generation.current;
    try {
      if (speech.provider === 'avni' && speech.recorded && speech.contentType === 'audio/mpeg') {
        if (!speech.audioUrl || !AVNI.test(speech.audioUrl)) throw new Error('Invalid Avni audio path.');
        await playAvni(speech.audioUrl, id);
        return;
      }
      if (speech.contentType !== 'audio/wav' || typeof speech.audioBase64 !== 'string' || speech.audioBase64.length > 7000000) {
        throw new Error('Invalid audio response.');
      }
      const bytes = Uint8Array.from(atob(speech.audioBase64), c => c.charCodeAt(0));
      const url = URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }));
      const audio = new Audio(url);
      urlRef.current = url;
      audioRef.current = audio;
      audio.onended = () => { if (generation.current === id) stop(); };
      audio.onerror = () => {
        if (generation.current !== id) return;
        stop();
        setError('Nova audio playback failed.');
      };
      try {
        await audio.play();
      } catch {
        if (generation.current !== id) return;
        stop();
        setError('Audio playback blocked. Use Replay to listen.');
        return;
      }
      if (generation.current !== id) return;
      setSpeaking(true);
      pulse(() => audio.currentTime, analyzeWav(bytes));
    } catch {
      if (generation.current !== id) return;
      stop();
      setError('Unable to decode neural audio.');
    }
  }, [enabled, playAvni, pulse, stop]);

  const speakText = useCallback((text: string) => {
    stop();
    setError('');
    if (!enabled || !text.trim()) return;
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      setError('Browser voice unavailable. Text response remains available.');
      return;
    }
    try {
      // Local voices only, so workspace details never reach a remote voice service.
      const voices = window.speechSynthesis.getVoices().filter(v => v.localService);
      const voice = voices.find(v => v.lang === 'en-IN') ?? voices.find(v => v.lang.startsWith('en'));
      if (!voice) {
        setError('No local English voice available. Text response remains available.');
        return;
      }
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = voice;
      utterance.lang = 'en-IN';
      utterance.rate = 0.95;
      utteranceRef.current = utterance;
      const current = () => utteranceRef.current === utterance;
      utterance.onstart = () => {
        if (!current()) return;
        const began = performance.now();
        setSpeaking(true);
        pulse(() => (performance.now() - began) / 1000, wobble);
      };
      utterance.onend = () => { if (current()) stop(); };
      utterance.onerror = () => {
        if (!current()) return;
        stop();
        setError('Browser playback unavailable. Try Replay.');
      };
      window.speechSynthesis.speak(utterance);
    } catch {
      stop();
      setError('Browser voice unavailable. Text response remains available.');
    }
  }, [enabled, pulse, stop]);

  const toggle = useCallback(() => {
    if (enabled) stop();
    setEnabled(previous => !previous);
  }, [enabled, stop]);

  useEffect(() => stop, [stop]);

  return { videoRef, videoPlaying, level, enabled, speaking, error, play, speakText, stop, toggle };
}
