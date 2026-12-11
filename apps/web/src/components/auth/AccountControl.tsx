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

import { useState } from 'react';
import { LogOut, ShieldCheck, ChevronDown } from 'lucide-react';
import { signOut, useSession } from '../../auth/auth-client';
import { useWorkspace } from '../../auth/WorkspaceProvider';

export default function AccountControl() {
  const { data: session } = useSession();
  const { workspace, workspaces, selectWorkspace } = useWorkspace();

  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function logout() {
    setBusy(true);
    setError('');

    try {
      const result = await signOut();

      if (result.error) {
        throw new Error('Logout failed');
      }

      window.location.replace('/login');
    } catch {
      setError('Unable to sign out. Please retry.');
    } finally {
      setBusy(false);
    }
  }

  async function startSimulation() {
    if (busy || workspace?.role !== 'admin') return;
    if (!window.confirm('Create a new empty synthetic workspace with the same active members? Existing records will be preserved.')) return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/workspaces/' + workspace.id + '/new-simulation', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' }, body: '{}',
      });
      if (!response.ok) throw new Error(response.status === 429 ? 'Please wait before creating another simulation.' : 'Unable to create simulation.');
      window.location.reload();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to create simulation.');
      setBusy(false);
    }
  }

  if (!session) return null;

  return (
    <div className="relative">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex cursor-pointer items-center gap-3 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-left hover:bg-neutral-50"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-neutral-950 text-sm font-semibold text-white">
          {session.user.name.slice(0, 2).toUpperCase()}
        </div>

        <div>
          <div className="text-xs font-semibold text-neutral-950">{session.user.name}</div>
          <div className="mt-1 text-[10px] uppercase tracking-widest text-blue-600">
            {workspace?.role ?? 'No workspace'}
          </div>
        </div>

        <ChevronDown size={15} className="text-neutral-500" />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-72 rounded-xl border border-neutral-200 bg-white p-4 shadow-xl">
          <div className="text-sm font-semibold">{session.user.name}</div>

          <div className="mt-1 break-all text-xs text-neutral-500">{session.user.email}</div>

          <div className="my-4 flex items-center gap-2 border-y border-neutral-100 py-3 text-xs text-emerald-700">
            <ShieldCheck size={17} />
            Authenticated identity
          </div>

          <label className="block text-xs font-semibold">
            Assigned workspace
            <select
              value={workspace?.id ?? ''}
              onChange={(event) => selectWorkspace(event.target.value)}
              disabled={workspaces.length === 0}
              className="mt-2 w-full rounded-lg border border-neutral-200 bg-white p-2 text-xs"
            >
              <option value="" disabled>
                Select workspace
              </option>

              {workspaces.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.id.slice(0, 8).toUpperCase()} — {item.role}
                </option>
              ))}
            </select>
          </label>

          {workspace?.role === 'admin' && (
            <button type="button" disabled={busy} onClick={() => void startSimulation()}
              className="mt-4 w-full rounded-lg bg-neutral-900 px-3 py-3 text-sm font-semibold text-white disabled:opacity-50">
              Start New Simulation
            </button>
          )}

          {error && (
            <p role="alert" className="text-xs text-red-600">
              {error}
            </p>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={() => void logout()}
            className="mt-5 flex w-full cursor-pointer items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-3 text-sm font-semibold text-red-700 disabled:opacity-50"
          >
            <LogOut size={17} />
            {busy ? 'Signing out...' : 'Sign out'}
          </button>
        </div>
      )}
    </div>
  );
}
