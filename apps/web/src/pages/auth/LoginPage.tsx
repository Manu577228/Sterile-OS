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

import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router';
import { motion, useReducedMotion } from 'motion/react';

import { ArrowRight, Eye, EyeOff, ShieldCheck, Plus, LoaderCircle } from 'lucide-react';

import { signIn, useSession } from '../../auth/auth-client';

export default function LoginPage() {
  const { data: session, isPending } = useSession();

  const reducedMotion = useReducedMotion();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (busy) return;

    setBusy(true);
    setError('');

    try {
      const result = await signIn.email({
        email: email.trim(),
        password,
        rememberMe: false,
      });

      if (result.error) {
        setError('Unable to sign in. Check your credentials.');
      } else {
        setPassword('');
      }
    } catch {
      setError('Authentication service unavailable.');
    } finally {
      setBusy(false);
    }
  }

  if (!isPending && session) {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="min-h-screen bg-white text-neutral-950 lg:grid lg:grid-cols-2">
      <section className="flex min-h-screen flex-col justify-between p-8 md:p-14">
        <header className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-neutral-950 text-white">
            <Plus size={30} strokeWidth={3} />
          </div>

          <div>
            <div className="font-display text-2xl font-semibold tracking-tight">sterile.os</div>

            <div className="text-[10px] tracking-[0.2em] text-neutral-500">
              SURGICAL INTELLIGENCE SYSTEMS
            </div>
          </div>
        </header>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mx-auto w-full max-w-md py-14"
        >
          <div className="mb-6 font-mono text-xs tracking-[0.2em] text-blue-600">
            01 / SECURE ACCESS
          </div>

          <h1 className="m-0 font-display text-5xl font-semibold leading-[1.05] tracking-tight md:text-6xl">
            Precision begins
            <br />
            with trust.
          </h1>

          <p className="mb-8 mt-5 text-sm leading-relaxed text-neutral-500">
            Access your authenticated surgical intelligence workspace.
          </p>

          <form onSubmit={submit} className="space-y-5">
            <label className="block space-y-2">
              <span className="text-sm font-semibold">Email address</span>

              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="operator@sterile.example"
                className="w-full rounded-lg border border-neutral-300 bg-white px-4 py-3.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-semibold">Password</span>

              <div className="relative">
                <input
                  type={visible ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-lg border border-neutral-300 bg-white px-4 py-3.5 pr-12 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />

                <button
                  type="button"
                  aria-label={visible ? 'Hide password' : 'Show password'}
                  onClick={() => setVisible((value) => !value)}
                  className="absolute inset-y-0 right-0 flex cursor-pointer items-center border-0 bg-transparent px-4 text-neutral-500"
                >
                  {visible ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={busy || isPending}
              className="flex w-full cursor-pointer items-center justify-between rounded-lg border-0 bg-neutral-950 px-5 py-4 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? 'Authenticating...' : 'Access workspace'}

              {busy ? (
                <LoaderCircle size={19} className="animate-spin" />
              ) : (
                <ArrowRight size={19} />
              )}
            </button>
          </form>

          <div className="mt-8 flex items-center gap-3 border-t border-neutral-200 pt-5">
            <ShieldCheck size={21} className="shrink-0 text-emerald-700" />

            <span className="text-xs leading-relaxed text-neutral-500">
              Authenticated access. Synthetic demonstration environment.
            </span>
          </div>
        </motion.div>

        <footer className="flex justify-between font-mono text-[10px] tracking-wider text-neutral-500">
          <span>STERILE OS / V0.1</span>
          <span>RESTRICTED ACCESS</span>
        </footer>
      </section>

      <section className="relative hidden min-h-screen flex-col justify-between overflow-hidden border-l border-neutral-200 bg-[#f7f7f5] p-14 lg:flex">
        <header className="flex justify-between font-mono text-xs tracking-widest text-neutral-500">
          <span>IDENTITY VERIFICATION</span>
          <span>01 — 03</span>
        </header>

        <div className="flex flex-1 items-center justify-center">
          <svg viewBox="0 0 400 400" className="w-full max-w-xl">
            {Array.from({ length: 15 }, (_, i) => (
              <circle
                key={i}
                cx="200"
                cy="200"
                r={30 + i * 11}
                fill="none"
                stroke="#b8b8b8"
                strokeWidth="0.65"
              />
            ))}

            <path d="M0 200H400M200 0V400" stroke="#a3a3a3" strokeDasharray="3 5" />

            <motion.g
              animate={reducedMotion ? undefined : { rotate: 360 }}
              transition={{
                duration: 40,
                repeat: Infinity,
                ease: 'linear',
              }}
              style={{ transformOrigin: '200px 200px' }}
            >
              <circle
                cx="200"
                cy="200"
                r="151"
                fill="none"
                stroke="#2457ff"
                strokeWidth="2"
                strokeDasharray="90 860"
              />

              <circle cx="200" cy="49" r="5" fill="#e22335" />
            </motion.g>

            <circle cx="200" cy="200" r="48" fill="#2457ff" fillOpacity="0.06" stroke="#2457ff" />

            <path d="M180 200H220M200 180V220" stroke="#2457ff" strokeWidth="3" />
          </svg>
        </div>

        <div>
          <div className="mb-4 font-mono text-xs tracking-widest text-blue-600">
            SYSTEM PRINCIPLES
          </div>

          <h2 className="font-display text-4xl font-semibold tracking-tight">
            Intelligence with accountability.
          </h2>

          <div className="mt-8 grid grid-cols-3 gap-4 border-t border-neutral-300 pt-5">
            {['Identity', 'Authorization', 'Auditability'].map((item, i) => (
              <div key={item}>
                <div className="font-mono text-xs text-blue-600">0{i + 1}</div>
                <div className="mt-2 text-sm font-semibold">{item}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
