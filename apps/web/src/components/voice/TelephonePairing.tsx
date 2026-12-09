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

import { useEffect, useState, useRef } from 'react';
import {
  Phone,
  PhoneOff,
  ShieldCheck,
  Timer,
} from 'lucide-react';

import {
  createTelephonePairing,
  getPairingStatus,
  disconnectTelephone,
  type TelephonePairing as Pairing,
  type PairingStatus,
} from '../../services/pairing-service';

interface Props {
  workspaceId: string;
}

export function TelephonePairing({ workspaceId }: Props) {
  const [pairing, setPairing] = useState<Pairing | null>(null);
  const [status, setStatus] = useState<PairingStatus | null>(null);
  const [now, setNow] = useState(Date.now());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const locked = useRef(false);
  const generation = useRef(0);

  useEffect(() => {
    const controller = new AbortController();
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;

    async function refresh() {
      const version = generation.current;

      try {
        if (!locked.current) {
          const result = await getPairingStatus(
            workspaceId,
            controller.signal,
          );

          if (
            !stopped &&
            version === generation.current &&
            !locked.current
          ) {
            setStatus(result);
            setError('');

            if (result.status !== 'pending') {
              setPairing(null);
            }
          }
        }
      } catch {
        if (!stopped && version === generation.current) {
          setStatus(null);
          setPairing(null);
          setError('Unable to verify telephone connection.');
        }
      } finally {
        if (!stopped) {
          timer = setTimeout(refresh, 1000);
        }
      }
    }

    void refresh();

    const clock = setInterval(() => {
      setNow(Date.now());
    }, 250);

    return () => {
      stopped = true;
      controller.abort();
      clearTimeout(timer);
      clearInterval(clock);
      generation.current++;
    };
  }, [workspaceId]);

  async function generate() {
    if (locked.current) return;

    locked.current = true;
    const version = ++generation.current;

    setBusy(true);
    setError('');

    try {
      const result = await createTelephonePairing(workspaceId);

      if (version !== generation.current) return;

      setPairing(result);
      setStatus({
        status: 'pending',
        expiresAt: result.expiresAt,
      });
      setNow(Date.now());
    } catch (error) {
      if (version === generation.current) {
        setError(
          error instanceof Error
            ? error.message
            : 'Pairing unavailable.',
        );
      }
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }

  async function disconnect() {
    if (locked.current) return;

    locked.current = true;
    const version = ++generation.current;

    setBusy(true);
    setError('');

    try {
      const result = await disconnectTelephone(workspaceId);

      if (version !== generation.current) return;

      setStatus(result);
      setPairing(null);
    } catch {
      if (version === generation.current) {
        setError('Unable to confirm disconnection. Please retry.');
      }
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }

  const seconds = Math.max(
    0,
    Math.ceil(((status?.expiresAt ?? now) - now) / 1000),
  );

  const duration =
    `${Math.floor(seconds / 60)}:` +
    String(seconds % 60).padStart(2, '0');

  const connected =
    status?.status === 'connected' && seconds > 0;

  const pending =
    status?.status === 'pending' && seconds > 0;

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-6">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-neutral-100 p-3">
          <Phone className="h-5 w-5" />
        </div>

        <div>
          <h3 className="font-semibold">
            Telephone pairing
          </h3>
          <p className="text-xs text-neutral-500">
            Secure Nova connection
          </p>
        </div>
      </div>

      {connected ? (
        <div className="mt-6">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-8 w-8 text-emerald-600" />

            <div>
              <p className="font-semibold text-emerald-700">
                Connected to Nova
              </p>
              <p className="text-xs text-neutral-500">
                Pairing code consumed
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 text-xs text-neutral-500">
            <Timer className="h-4 w-4" />
            Authorization expires in {duration}
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={disconnect}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium disabled:opacity-50"
          >
            <PhoneOff className="h-4 w-4" />
            Revoke connection
          </button>
        </div>
      ) : pending && pairing &&
          pairing.expiresAt === status?.expiresAt ? (
        <div className="mt-6">
          <div className="grid grid-cols-6 gap-2">
            {pairing.code.split('').map((digit, index) => (
              <div
                key={index}
                className="rounded-lg border p-3 text-center text-2xl font-semibold tabular-nums"
              >
                {digit}
              </div>
            ))}
          </div>

          <p className="mt-4 text-xs text-neutral-500">
            Expires in {duration} · Single use
          </p>

          <div className="mt-3 h-1 overflow-hidden rounded-full bg-neutral-100">
            <div
              className="h-full bg-neutral-900 transition-all"
              style={{ width: `${Math.min(100, seconds / 120 * 100)}%` }}
            />
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={disconnect}
            className="mt-4 text-xs text-neutral-500 underline"
          >
            Cancel pairing
          </button>
        </div>
      ) : pending ? (
        <div className="mt-6">
          <p className="text-sm">
            A pairing code is already active.
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={disconnect}
            className="mt-3 rounded-xl border px-4 py-2 text-sm"
          >
            Cancel previous code
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={busy || status === null}
          onClick={generate}
          className="mt-6 w-full rounded-xl bg-neutral-900 px-4 py-3 text-sm font-medium text-white disabled:opacity-50"
        >
          {busy
            ? 'Processing...'
            : status === null
              ? 'Checking connection...'
              : 'Generate pairing code'}
        </button>
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="mt-5 flex items-start gap-2 text-xs text-neutral-500">
        <ShieldCheck className="h-4 w-4 shrink-0" />
        <span>
          Dashboard approval remains mandatory.
          Do not share your pairing code.
        </span>
      </div>
    </section>
  );
}
