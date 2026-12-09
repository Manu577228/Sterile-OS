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

import { WorkspaceProvider } from '../../auth/WorkspaceProvider';
import type { ReactNode } from 'react';
import { Navigate } from 'react-router';
import { LoaderCircle, ShieldCheck } from 'lucide-react';
import { useSession } from '../../auth/auth-client';

interface Props {
  children: ReactNode;
}

export default function ProtectedRoute({ children }: Props) {
  const { data: session, isPending, error, refetch } = useSession();

  if (isPending) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white">
        <div className="space-y-4 text-center">
          <ShieldCheck size={36} className="mx-auto text-blue-600" />

          <h2 className="font-display text-2xl font-semibold">Verifying identity</h2>

          <LoaderCircle size={22} className="mx-auto animate-spin text-neutral-500" />

          <p className="font-mono text-xs text-neutral-500">STERILE OS / SECURE ACCESS</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white">
        <div className="space-y-4 text-center">
          <h2 className="text-xl font-semibold">Authentication unavailable</h2>

          <p className="text-sm text-neutral-500">Unable to verify your session.</p>

          <button
            type="button"
            onClick={() => void refetch()}
            className="cursor-pointer rounded-lg bg-neutral-950 px-5 py-3 text-white"
          >
            Retry connection
          </button>
        </div>
      </main>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return <WorkspaceProvider>{children}</WorkspaceProvider>;
}
