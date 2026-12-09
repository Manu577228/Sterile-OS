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

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { useSession } from './auth-client';

import { fetchWorkspaces, type AuthenticatedWorkspace } from './workspace-service';

interface WorkspaceContextValue {
  workspaces: AuthenticatedWorkspace[];
  workspace: AuthenticatedWorkspace | null;
  selectWorkspace: (id: string) => void;
  loading: boolean;
  error: string;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { data: session } = useSession();
  const userId = session?.user.id;

  const [workspaces, setWorkspaces] = useState<AuthenticatedWorkspace[]>([]);

  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [loadedUser, setLoadedUser] = useState<string | null>(null);

  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    setWorkspaces([]);
    setSelectedId(null);
    setLoadedUser(null);
    setError('');

    if (!userId) {
      return () => controller.abort();
    }

    fetchWorkspaces(controller.signal)
      .then((items) => {
        if (controller.signal.aborted) return;

        setWorkspaces(items);
        setSelectedId(items[0]?.id ?? null);
        setLoadedUser(userId);
      })
      .catch(() => {
        if (controller.signal.aborted) return;

        setError('Unable to load assigned workspaces.');
        setLoadedUser(userId);
      });

    return () => controller.abort();
  }, [userId]);

  const ready = !!userId && loadedUser === userId;

  const available = ready ? workspaces : [];

  const workspace = available.find((item) => item.id === selectedId) ?? null;

  function selectWorkspace(id: string) {
    if (available.some((item) => item.id === id)) {
      setSelectedId(id);
    }
  }

  return (
    <WorkspaceContext.Provider
      value={{
        workspaces: available,
        workspace,
        selectWorkspace,
        loading: !!userId && !ready,
        error: ready ? error : '',
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);

  if (!context) {
    throw new Error('WorkspaceProvider required');
  }

  return context;
}
