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

import { usePendingProposal } from "../../hooks/usePendingProposal";
import { TelephonePairing } from "../../components/voice/TelephonePairing";
import MicrophoneControl from '../../components/voice/MicrophoneControl';
import ProposalApproval from '../../components/voice/ProposalApproval';
import './voice-workspace.css';
import NovaAvatar from '../../components/nova/NovaAvatar';
import { useState, useEffect } from 'react';
import { formatAIResponse } from '../../components/voice/format-ai-response';
import { useNeuralAudio } from '../../hooks/useNeuralAudio';
import { Volume2, VolumeX, Headphones } from 'lucide-react';

import { Send, Square, Trash2, AudioLines, ShieldCheck } from 'lucide-react';

import { useWorkspace } from '../../auth/WorkspaceProvider';
import { useVoicePlayground } from '../../hooks/useVoicePlayground';

import { IntentInspector } from '../../components/voice/IntentInspector';

const suggestions = [
  'Capture size four, lot 8842-A.',
  'Correction, size five, lot 8849-B.',
  'Verify the implant information.',
  'Please request the scrub nurse.',
  'What is the current implant status?',
];

export default function VoicePlaygroundPage() {
  const { workspace } = useWorkspace();

  return (
    <VoiceWorkspace
      key={workspace?.id ?? 'unassigned'}
      workspaceId={workspace?.id ?? ''}
      role={workspace?.role}
    />
  );
}

function VoiceWorkspace({ workspaceId, role }: { workspaceId: string; role?: string }) {
  const [input, setInput] = useState('');

  const session = useVoicePlayground(workspaceId);
  const incoming = usePendingProposal(workspaceId, !session.busy && (role === 'surgeon' || role === 'nurse'));

  const voice = useNeuralAudio();

  const speech = session.latest?.speech;
  const fallbackText = session.latest ? formatAIResponse(session.latest) : '';
  const speakText = voice.speakText;
  const playVoice = voice.play;
  const stopVoice = voice.stop;

  useEffect(() => {
    if (session.busy || !session.latest) {
      stopVoice();
      return;
    }

    if (speech) void playVoice(speech);
    else speakText(fallbackText);
  }, [speech, session.latest, fallbackText, session.busy, playVoice, speakText, stopVoice]);

  function submit(text: string) {
    if (!text.trim() || session.busy || !workspaceId) {
      return;
    }

    setInput('');
    void session.send(text, voice.enabled);
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-6 p-6 text-neutral-900 lg:p-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] tracking-[0.25em] text-[#2457FF]">
            STERILE OS / INTELLIGENCE
          </p>

          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.05em] md:text-5xl">
            Voice Playground.
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-neutral-500">
            Natural-language documentation with deterministic validation and authenticated workspace
            access.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs">
          <AudioLines size={14} className="text-[#2457FF]" />
          Groq Intelligence
        </div>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ['AI provider', 'Groq'],
          ['Latest latency', session.latest ? `${session.latest.latencyMs} ms` : '—'],
          ['Utterances', session.messages.filter((message) => message.role === 'user').length],
          ['Execution mode', 'Proposal only'],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-neutral-200 bg-white p-5">
            <p className="text-xs text-neutral-500">{label}</p>

            <p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p>
          </div>
        ))}
      </div>

      <div className="nova-workspace-grid">
        <section className="rounded-2xl border border-neutral-200 bg-white p-5">
          <NovaAvatar speaking={voice.speaking} busy={session.busy} level={voice.level} videoRef={voice.videoRef} videoPlaying={voice.videoPlaying} />

          <div className="mb-5 space-y-3 rounded-xl border border-neutral-200 p-4">
            <p className="font-mono text-[10px] tracking-widest text-neutral-500">
              {speech?.provider === 'avni' ? 'AVNI / RECORDED VOICE' : speech ? 'MITHI EDGE / NEURAL VOICE' : import.meta.env.PROD ? 'NOVA / AVNI VOICE' : 'NOVA / NEURAL OR LOCAL SPEECH'}
            </p>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-lg font-semibold">Nova</p>
                <p className="text-xs text-neutral-500">
                  {voice.speaking ? 'Speaking' : voice.enabled ? 'Voice enabled' : 'Muted'}
                </p>
              </div>

              <button
                type="button"
                onClick={voice.toggle}
                aria-label="Toggle assistant audio"
                aria-pressed={voice.enabled}
                className="rounded-lg border border-neutral-200 p-3"
              >
                {voice.enabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
              </button>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={(!speech && !fallbackText) || !voice.enabled || session.busy}
                onClick={() => speech ? void voice.play(speech) : voice.speakText(fallbackText)}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-neutral-200 p-2 text-xs disabled:opacity-40"
              >
                <Headphones size={14} /> Replay
              </button>

              <button
                type="button"
                onClick={voice.stop}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-neutral-200 p-2 text-xs"
              >
                <Square size={14} /> Stop
              </button>
            </div>

            {speech && (
              <p className="font-mono text-[10px] text-neutral-500">
                {speech.recorded ? (voice.videoPlaying ? 'Recorded Nova video / no live inference' : 'Recorded Avni response / no live inference') : speech.cacheHit
                  ? 'Cached audio / 0 additional credits'
                  : `Audio generation: ${speech.latencyMs} ms`}
              </p>
            )}

            {(voice.error || (session.latest?.speechError && !fallbackText)) && (
              <p role="alert" className="text-xs text-red-600">
                {voice.error || 'Neural voice unavailable. Text response remains available.'}
              </p>
            )}
          </div>

          <div className="border-t border-neutral-200 pt-5">
            <p className="mb-3 font-mono text-[10px] tracking-[0.15em] text-neutral-500">
              TRY AN INSTRUCTION
            </p>

            <div className="space-y-2">
              {suggestions.map((text) => (
                <button
                  key={text}
                  type="button"
                  disabled={session.busy || !workspaceId}
                  onClick={() => submit(text)}
                  className="w-full rounded-lg border border-neutral-200 bg-white p-3 text-left text-xs leading-relaxed transition-colors hover:border-[#2457FF] disabled:opacity-40"
                >
                  {text}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="flex min-h-[600px] min-w-0 flex-col rounded-2xl border border-neutral-200 bg-white">
          <div className="flex items-center justify-between border-b border-neutral-200 p-5">
            <div>
              <h2 className="text-lg font-semibold">Conversation</h2>

              <p className="mt-1 text-xs text-neutral-500">Live AI inference / text input</p>
            </div>

            <button
              type="button"
              onClick={session.clear}
              aria-label="Clear conversation"
              className="rounded-lg border border-neutral-200 p-2 hover:bg-neutral-100"
            >
              <Trash2 size={15} />
            </button>
          </div>

          <div
            aria-live="polite"
            className="max-h-[650px] min-h-[350px] flex-1 space-y-4 overflow-y-auto p-5"
          >
            {session.messages.length === 0 && (
              <div className="py-20 text-center">
                <AudioLines size={32} className="mx-auto text-[#2457FF]" />

                <p className="mt-5 text-lg font-medium">Start a conversation.</p>

                <p className="mt-2 text-sm text-neutral-500">
                  Enter a synthetic documentation instruction.
                </p>
              </div>
            )}

            {session.messages.map((message) => (
              <div
                key={message.id}
                className={`rounded-xl p-4 ${
                  message.role === 'user' ? 'ml-8 bg-neutral-100' : 'mr-8 border border-neutral-200'
                }`}
              >
                <p className="mb-2 font-mono text-[10px] tracking-wider text-neutral-500">
                  {message.role === 'user' ? 'YOU' : 'STERILE INTELLIGENCE'}
                </p>

                <p className="break-words text-sm leading-relaxed">{message.text}</p>

                {message.response && (
                  <p className="mt-3 font-mono text-[10px] text-[#2457FF]">
                    {message.response.intent.intent}
                    {' / '}
                    {message.response.latencyMs} ms
                  </p>
                )}
              </div>
            ))}

            {session.busy && (
              <p className="animate-pulse text-xs text-[#2457FF]">Interpreting instruction...</p>
            )}

            {session.error && (
              <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">
                {session.error}
              </p>
            )}
          </div>

          {session.latest?.proposal && session.latest.decision.status === 'proposal' && (
            <div className="border-t border-neutral-200 p-4">
              <ProposalApproval
                key={session.latest.proposal.id}
                workspaceId={workspaceId}
                proposal={session.latest.proposal}
                command={session.latest.decision.command}
                size={session.latest.decision.intent.size}
                lot={session.latest.decision.intent.lot}
                disabled={session.busy}
              />
            </div>
          )}

          <div className="border-t border-neutral-200 p-4">
            <MicrophoneControl
              disabled={session.busy}
              onStart={voice.stop}
              onTranscript={(text) => setInput(text)}
            />
          </div>

          {(role === 'surgeon' || role === 'nurse') && workspaceId && (
            <TelephonePairing key={workspaceId} workspaceId={workspaceId} />
          )}


{incoming.proposal &&
 incoming.proposal.id !== session.latest?.proposal?.id && (
  <section className="rounded-2xl border bg-white p-5">
    <h3 className="mb-3 text-sm font-semibold">
      Incoming transaction proposal
    </h3>

    <ProposalApproval
      key={incoming.proposal.id}
      workspaceId={workspaceId}
      proposal={incoming.proposal}
      command={incoming.proposal.decision.command}
      size={incoming.proposal.decision.intent.size}
      lot={incoming.proposal.decision.intent.lot}
      disabled={session.busy}
    />
  </section>
)}
<form
            className="border-t border-neutral-200 p-4"
            onSubmit={(event) => {
              event.preventDefault();
              submit(input);
            }}
          >
            <div className="flex items-center gap-3">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                maxLength={1000}
                aria-label="Documentation instruction"
                placeholder="Enter a documentation instruction..."
                className="min-w-0 flex-1 rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#2457FF]"
              />

              {session.busy ? (
                <button
                  type="button"
                  onClick={session.stop}
                  aria-label="Cancel AI request"
                  className="rounded-xl border border-neutral-200 p-3"
                >
                  <Square size={18} />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim() || !workspaceId}
                  aria-label="Send instruction"
                  style={{
                    backgroundColor: '#111111',
                    color: '#FFFFFF',
                  }}
                  className="rounded-xl p-3 disabled:opacity-40"
                >
                  <Send size={18} />
                </button>
              )}
            </div>

            <p className="mt-3 text-[10px] text-neutral-500">
              Synthetic data only. AI proposals cannot automatically execute transactions.
            </p>
          </form>
        </section>

        <aside className="nova-diagnostics">
          <details className="rounded-2xl border border-neutral-200 bg-white">
            <summary className="cursor-pointer px-6 py-5 text-sm font-medium">
              Intelligence diagnostics & safety controls
            </summary>
            <div className="nova-diagnostics-grid">
              <IntentInspector response={session.latest} role={role} />

              <div className="rounded-2xl border border-neutral-200 bg-white p-5">
                <ShieldCheck size={24} className="text-[#2457FF]" />

                <h3 className="mt-3 font-semibold">Deterministic control</h3>

                <p className="mt-2 text-xs leading-relaxed text-neutral-500">
                  AI extracts intent. The server validates role, synthetic catalog and workspace
                  revision. No transaction is executed by this playground.
                </p>
              </div>
            </div>
          </details>
        </aside>
      </div>
    </div>
  );
}
