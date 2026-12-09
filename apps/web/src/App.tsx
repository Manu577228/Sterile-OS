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

import React, { useEffect, useState, Suspense, lazy } from 'react';
import { Activity, ArrowUpRight, ShieldAlert, Mic, Layers, Radio, RotateCcw } from 'lucide-react';
import { initial, type State, type Action } from '@sterile/core';
import { io } from 'socket.io-client';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/space-grotesk/latin-600.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import './styles/legacy.css';
const Scene = lazy(() => import('./scene'));
const api = import.meta.env.VITE_API_URL || '';
const id = sessionStorage.getItem('sterile-demo') || crypto.randomUUID();
sessionStorage.setItem('sterile-demo', id);
export default function App() {
  const [s, setS] = useState<State>(initial),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [online, setOnline] = useState(false),
    [show3d, setShow3d] = useState(false);
  useEffect(() => {
    const socket = io(api || undefined);
    socket.on('connect', () => {
      setOnline(true);
      socket.emit('subscribe', id);
      fetch(`${api}/api/demo/${id}`)
        .then((r) => r.json())
        .then(setS)
        .catch(() => setError('Unable to load demo'));
    });
    socket.on('disconnect', () => setOnline(false));
    socket.on('state', setS);
    return () => {
      socket.disconnect();
    };
  }, []);
  async function act(type: Action['type']) {
    setBusy(true);
    setError('');
    try {
      const r = await fetch(`${api}/api/demo/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, expectedVersion: s.revision }),
      });
      const data = await r.json();
      if (!r.ok) throw Error(data.error || 'Request failed');
      setS(data);
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  }
  const d = s.draft;
  const conflict = d?.status === 'review_required';
  return (
    <>
      <header>
        <div className="brand">
          <Activity /> sterile<span>.</span>os <small> / SURGICAL SYSTEMS</small>
        </div>
        <div className="connection">
          <i className={online ? 'on' : ''} />
          {online ? 'API CONNECTED' : 'CONNECTING'} <b>SIMULATION</b>
        </div>
      </header>
      <div className="layout">
        <aside>
          <small>WORKSPACE / 01</small>
          <a href="#overview">
            <Activity size={17} /> Overview
          </a>
          <a href="#voice">
            <Mic size={17} /> Voice workspace
          </a>
          <a href="#ledger">
            <Layers size={17} /> Implant ledger
          </a>
          <a href="#safety">
            <ShieldAlert size={17} /> Safety review
          </a>
          <a href="#events">
            <Radio size={17} /> Event stream
          </a>
          <footer>
            ST / 001
            <br />
            Synthetic data only
          </footer>
        </aside>
        <main id="overview">
          <div className="eyebrow">CLINICAL OPERATIONS / ROOM 04</div>
          <div className="heading">
            <div>
              <h1>
                Operating room<span>.</span>
              </h1>
              <p>Left knee arthroplasty · Synthetic case SYN-0084</p>
            </div>
            <button onClick={() => act('reset')} disabled={busy}>
              <RotateCcw size={15} /> Reset demo
            </button>
          </div>
          <div className="metrics">
            {[
              [d ? 1 : 0, 'Implant records'],
              [conflict ? 1 : 0, 'Review required'],
              [s.requests, 'Team requests'],
            ].map(([n, t], i) => (
              <article key={t}>
                <small>{t}</small>
                <strong className={i === 1 ? 'red' : i === 2 ? 'blue' : ''}>
                  {String(n).padStart(2, '0')}
                </strong>
              </article>
            ))}
          </div>
          <div className="columns">
            <article id="voice">
              <div className="label">
                <h2>Voice workspace</h2>
                <small className="blue">SCRIPTED INPUT</small>
              </div>
              <div className="wave">
                {Array.from({ length: 55 }, (_, i) => (
                  <i
                    key={i}
                    style={{ height: 8 + Math.abs(Math.sin(i * 0.8) * Math.cos(i * 0.05)) * 62 }}
                  />
                ))}
              </div>
              <p>Exercise the transaction engine with simulated commands.</p>
              <div className="commands">
                {(
                  [
                    ['capture', 'Capture size 4 / lot 8842-A'],
                    ['correct', 'Scratch that — size 5 / lot 8849-B'],
                    ['verify', 'Run synthetic checks'],
                    ['confirm', 'Confirm documentation'],
                    ['dispatch', 'Request nurse review'],
                    ['acknowledge', 'Acknowledge request'],
                  ] as const
                ).map(([k, t]) => (
                  <button disabled={busy || !online} key={k} onClick={() => act(k)}>
                    {t}
                    <ArrowUpRight size={15} />
                  </button>
                ))}
              </div>
              {error && (
                <p role="alert" className="red">
                  {error}
                </p>
              )}
            </article>
            <article>
              <div className="label">
                <h2>Anatomical context</h2>
                <small>ILLUSTRATIVE</small>
              </div>
              {show3d ? (
                <Suspense fallback={<p>Loading 3D scene…</p>}>
                  <Scene />
                </Suspense>
              ) : (
                <div className="anatomy">
                  <Layers size={72} strokeWidth={0.8} />
                  <button onClick={() => setShow3d(true)}>Open interactive 3D</button>
                </div>
              )}
              <p>Generic component geometry, not a clinical model.</p>
              <hr />
              <small>PATIENT CONTEXT</small>
              <h3>Documented demo sensitivity: nickel</h3>
            </article>
          </div>
          <article id="safety" className={conflict ? 'alert danger' : 'alert'}>
            <ShieldAlert />
            <div>
              <h2>{conflict ? 'Review required' : 'Safety workflow'}</h2>
              <p>
                {conflict
                  ? 'Synthetic material discrepancy. Documentation blocked.'
                  : d?.status === 'pending_confirmation'
                    ? 'Demo checks complete; human confirmation required.'
                    : 'No active simulated conflict.'}
              </p>
            </div>
          </article>
          <article id="ledger">
            <div className="label">
              <h2>Implant ledger</h2>
              <small>REV {s.revision}</small>
            </div>
            {d ? (
              <div className="record">
                <b>Femoral component</b>
                <span>SIZE {d.size}</span>
                <span>LOT {d.lot}</span>
                <span>{d.status.replaceAll('_', ' ')}</span>
              </div>
            ) : (
              <p>No implant draft yet.</p>
            )}
          </article>
          <article id="events">
            <h2>Event stream</h2>
            <p>
              {s.acknowledged}/{s.requests} requests acknowledged (simulated)
            </p>
            {s.events.map((e, i) => (
              <div className="event" key={i}>
                <small>{String(s.events.length - i).padStart(2, '0')}</small>
                {e}
              </div>
            ))}
          </article>
        </main>
      </div>
    </>
  );
}
