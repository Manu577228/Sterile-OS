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

import { Mic, MicOff, ArrowUp } from 'lucide-react';

import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';

interface Props {
  disabled?: boolean;
  onStart: () => void;
  onTranscript: (text: string) => void;
}

export default function MicrophoneControl({ disabled = false, onStart, onTranscript }: Props) {
  const speech = useSpeechRecognition();

  const text = speech.transcript.trim();

  function toggle() {
    if (speech.listening) {
      speech.stop();
      return;
    }

    onStart();
    speech.start();
  }

  return (
    <section className="rounded-xl border border-neutral-200 bg-white p-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label={speech.listening ? 'Stop recording' : 'Start recording'}
          disabled={disabled || !speech.supported}
          onClick={toggle}
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-colors disabled:opacity-40 ${
            speech.listening ? 'animate-pulse bg-red-600 text-white' : 'bg-neutral-900 text-white'
          }`}
        >
          {speech.listening ? <MicOff size={21} /> : <Mic size={21} />}
        </button>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">
            {speech.listening ? 'Listening...' : 'Speak to Nova'}
          </p>

          <p className="mt-1 text-xs text-neutral-500">
            {speech.supported ? 'English · India' : 'Recognition unavailable'}
          </p>
        </div>
      </div>

      {(text || speech.interim) && (
        <div className="mt-3 rounded-lg bg-neutral-50 p-3 text-sm leading-relaxed">
          <span>{text}</span>

          <span className="text-neutral-400"> {speech.interim}</span>
        </div>
      )}

      {text && !speech.listening && (
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            onTranscript(text);
            speech.clear();
          }}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-sm disabled:opacity-40"
        >
          Use transcript
          <ArrowUp size={15} />
        </button>
      )}

      {speech.error && (
        <p role="alert" className="mt-3 text-xs text-red-600">
          {speech.error}
        </p>
      )}
    </section>
  );
}
