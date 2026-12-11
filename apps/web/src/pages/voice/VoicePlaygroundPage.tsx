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

import { usePendingProposal } from '../../hooks/usePendingProposal';
import { TelephonePairing } from '../../components/voice/TelephonePairing';
import MicrophoneControl from '../../components/voice/MicrophoneControl';
import ProposalApproval from '../../components/voice/ProposalApproval';
import NovaAvatar from '../../components/nova/NovaAvatar';
import { useState, useEffect, useRef } from 'react';
import { formatAIResponse } from '../../components/voice/format-ai-response';
import { useNeuralAudio } from '../../hooks/useNeuralAudio';
import { Volume2, VolumeX, RotateCcw, Send, Square, Trash2, AudioLines, ShieldCheck, ArrowUpRight, ChevronDown, Fingerprint } from 'lucide-react';
import { useWorkspace } from '../../auth/WorkspaceProvider';
import { useVoicePlayground } from '../../hooks/useVoicePlayground';
import { IntentInspector } from '../../components/voice/IntentInspector';
import './voice-workspace.css';

const surgeonPrompts = [
  ['Capture', 'Capture size four, lot 8842-A.'],
  ['Correct', 'Correction, size five, lot 8849-B.'],
  ['Verify', 'Verify the implant information.'],
  ['Request nurse', 'Please request the scrub nurse.'],
];
const statusPrompt = ['Status', 'What is the current implant status?'];

export default function VoicePlaygroundPage() {
  const { workspace } = useWorkspace();
  return <VoiceWorkspace key={workspace?.id ?? 'unassigned'} workspaceId={workspace?.id ?? ''} role={workspace?.role} />;
}

function VoiceWorkspace({ workspaceId, role }: { workspaceId: string; role?: string }) {
  const [input, setInput] = useState('');
  const session = useVoicePlayground(workspaceId);
  const canPair = role === 'surgeon' || role === 'nurse';
  const incoming = usePendingProposal(workspaceId, !session.busy && canPair);
  const voice = useNeuralAudio();
  const speech = session.latest?.speech;
  const fallbackText = session.latest ? formatAIResponse(session.latest) : '';
  const { play: playVoice, speakText, stop: stopVoice } = voice;
  const transcriptRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (session.busy || !session.latest) {
      stopVoice();
      return;
    }
    if (speech) void playVoice(speech);
    else speakText(fallbackText);
  }, [speech, session.latest, fallbackText, session.busy, playVoice, speakText, stopVoice]);

  useEffect(() => {
    const el = transcriptRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [session.messages, session.busy, session.error]);

  function submit(text: string) {
    if (!text.trim() || session.busy || !workspaceId) return;
    setInput('');
    void session.send(text, voice.enabled);
  }

  const prompts = role === 'surgeon' ? [...surgeonPrompts, statusPrompt] :
    role === 'nurse' ? [['Acknowledge review', 'Acknowledge the staff review request.'], statusPrompt] : [statusPrompt];
  const localProposal = session.latest?.proposal && session.latest.decision.status === 'proposal' ? session.latest : null;
  const remoteProposal = incoming.proposal && incoming.proposal.id !== session.latest?.proposal?.id ? incoming.proposal : null;
  const count = session.messages.filter(message => message.role === 'user').length;
  const mode = voice.speaking ? 'Speaking' : session.busy ? 'Interpreting' : 'Ready';

  return (
    <main className="nova-studio">
      <header className="nova-studio-header">
        <div>
          <div className="nova-kicker"><span className="nova-signal" /> INTELLIGENCE / VOICE WORKSPACE</div>
          <h1>Voice playground<span>.</span></h1>
          <p>Speak naturally. Review deliberately. Every transaction remains yours to authorize.</p>
        </div>
        <div className="nova-role"><Fingerprint size={17} /><div><span>AUTHENTICATED ROLE</span><strong>{role ?? 'Unassigned'}</strong></div></div>
      </header>

      <div className="nova-status-strip" aria-label="Session information">
        <div><span>INTELLIGENCE</span><strong>Groq</strong></div>
        <div><span>LAST INFERENCE</span><strong>{session.latest ? `${session.latest.latencyMs} ms` : '—'}</strong></div>
        <div><span>INSTRUCTIONS</span><strong>{String(count).padStart(2, '0')}</strong></div>
        <div><span>EXECUTION</span><strong><ShieldCheck size={15} /> Proposal only</strong></div>
      </div>

      <div className="nova-studio-grid">
        <aside className="nova-stage-column" aria-label="Nova assistant">
          <section className="nova-panel nova-stage">
            <div className="nova-panel-heading"><div><span className="nova-kicker">01 / AVATAR</span><h2>Meet Nova</h2></div><span className="nova-mode" role="status"><span className="nova-signal" />{mode}</span></div>
            <NovaAvatar speaking={voice.speaking} busy={session.busy} level={voice.level} videoRef={voice.videoRef} videoPlaying={voice.videoPlaying} />
            <div className="nova-transport" aria-label="Assistant playback">
              <button type="button" onClick={voice.toggle} aria-label="Toggle assistant audio" aria-pressed={voice.enabled}>{voice.enabled ? <Volume2 size={17} /> : <VolumeX size={17} />}<span>{voice.enabled ? 'Mute' : 'Unmute'}</span></button>
              <button type="button" disabled={(!speech && !fallbackText) || !voice.enabled || session.busy} onClick={() => speech ? void voice.play(speech) : voice.speakText(fallbackText)}><RotateCcw size={16} /><span>Replay</span></button>
              <button type="button" onClick={voice.stop}><Square size={15} /><span>Stop</span></button>
            </div>
            <div className="nova-media-note">{voice.videoPlaying ? 'AVNI / RECORDED VIDEO' : speech?.provider === 'avni' ? 'AVNI / RECORDED RESPONSE' : speech ? 'NEURAL AUDIO' : 'NOVA / VOICE ASSISTANT'}</div>
            {(voice.error || (session.latest?.speechError && !fallbackText)) && <p role="alert" className="nova-error">{voice.error || 'Neural voice unavailable. Text response remains available.'}</p>}
          </section>

          <section className="nova-panel nova-quick">
            <div className="nova-panel-heading"><div><span className="nova-kicker">QUICK START</span><h2>Suggested instructions</h2></div></div>
            <div className="nova-prompts">{prompts.map(([label, text]) => (
              <button key={text} type="button" disabled={session.busy || !workspaceId} onClick={() => submit(text)}><span><strong>{label}</strong><small>{text}</small></span><ArrowUpRight size={15} /></button>
            ))}</div>
          </section>
        </aside>

        <section className="nova-panel nova-conversation" aria-label="Conversation">
          <div className="nova-panel-heading nova-thread-heading"><div><span className="nova-kicker">02 / CONVERSATION</span><h2>Instruction stream</h2></div><button type="button" className="nova-icon-button" onClick={() => { voice.stop(); session.clear(); }} aria-label="Clear conversation" title="Clear conversation"><Trash2 size={17} /></button></div>
          <div ref={transcriptRef} className="nova-thread" aria-live="polite" aria-relevant="additions text">
            {session.messages.length === 0 && <div className="nova-empty"><div className="nova-empty-icon"><AudioLines size={30} /></div><h3>How can I assist?</h3><p>Type an instruction or use the microphone. Nova prepares the next step for your review.</p><span>VOICE OR TEXT / SYNTHETIC WORKSPACE</span></div>}
            {session.messages.map(message => <article key={message.id} className={`nova-message nova-message-${message.role}`}>
              <div className="nova-message-meta"><span>{message.role === 'user' ? 'YOU' : 'NOVA'}</span><time dateTime={new Date(message.createdAt).toISOString()}>{new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time></div>
              <p>{message.text}</p>
              {message.response && <div className="nova-message-detail"><span>{message.response.intent.intent.replaceAll('_', ' ')}</span><span>{message.response.latencyMs} ms</span></div>}
            </article>)}
            {session.busy && <p className="nova-thinking" role="status"><span className="nova-signal" /> Interpreting instruction…</p>}
            {session.error && <p role="alert" className="nova-error">{session.error}</p>}
          </div>

          <div className="nova-composer">
            <MicrophoneControl disabled={session.busy} onStart={voice.stop} onTranscript={text => { setInput(text); inputRef.current?.focus(); }} />
            <form onSubmit={event => { event.preventDefault(); submit(input); }}>
              <label htmlFor="nova-instruction" className="nova-kicker">YOUR INSTRUCTION</label>
              <div className="nova-compose-row">
                <input ref={inputRef} id="nova-instruction" value={input} onChange={event => setInput(event.target.value)} maxLength={1000} placeholder="Ask Nova or enter a command…" />
                {session.busy ? <button type="button" onClick={session.stop} aria-label="Cancel AI request"><Square size={18} /></button> :
                  <button type="submit" disabled={!input.trim() || !workspaceId} aria-label="Send instruction"><Send size={18} /></button>}
              </div>
            </form>
            <p className="nova-composer-note"><ShieldCheck size={14} /> Synthetic data only. No automatic transaction execution.</p>
          </div>
        </section>

        <aside className="nova-review-column" aria-label="Authorization and connections">
          <section className="nova-panel nova-review">
            <div className="nova-panel-heading"><div><span className="nova-kicker">03 / AUTHORIZATION</span><h2>Review desk</h2></div><ShieldCheck size={20} /></div>
            {localProposal?.proposal && localProposal.decision.status === 'proposal' && <ProposalApproval key={localProposal.proposal.id} workspaceId={workspaceId} proposal={localProposal.proposal} command={localProposal.decision.command} size={localProposal.decision.intent.size} lot={localProposal.decision.intent.lot} disabled={session.busy} />}
            {remoteProposal && <div className="nova-remote"><p className="nova-kicker">INCOMING TELEPHONE PROPOSAL</p><ProposalApproval key={remoteProposal.id} workspaceId={workspaceId} proposal={remoteProposal} command={remoteProposal.decision.command} size={remoteProposal.decision.intent.size} lot={remoteProposal.decision.intent.lot} disabled={session.busy} /></div>}
            {!localProposal && !remoteProposal && <div className="nova-review-empty"><ShieldCheck size={26} /><h3>No proposal to review</h3><p>Eligible instructions appear here with their approval window and transaction details.</p></div>}
            <p className="nova-review-note">Only authorized human approval can commit a proposed transaction.</p>
          </section>
          {canPair && workspaceId && <section className="nova-panel nova-telephone"><div className="nova-panel-heading"><div><span className="nova-kicker">04 / TELEPHONE</span><h2>Secure connection</h2></div></div><TelephonePairing key={workspaceId} workspaceId={workspaceId} /></section>}
        </aside>
      </div>

      <details className="nova-panel nova-diagnostics">
        <summary><span><span className="nova-kicker">ENGINEERING / OPTIONAL</span><strong>Intelligence diagnostics</strong></span><ChevronDown size={18} /></summary>
        <div className="nova-diagnostics-grid">
          <IntentInspector response={session.latest} role={role} />
          <section className="nova-diagnostic-note"><ShieldCheck size={24} /><h3>Deterministic control</h3><p>AI extracts intent. The server validates role, synthetic catalog and workspace revision. The playground itself cannot execute a transaction without explicit approval.</p></section>
        </div>
      </details>
    </main>
  );
}
