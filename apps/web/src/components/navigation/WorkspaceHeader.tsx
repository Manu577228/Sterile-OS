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

import AccountControl from '../auth/AccountControl';
import { ChevronRight, Menu, Command } from 'lucide-react';

import { useLocation } from 'react-router';

import { navigationItems } from '@/config/navigation';
import { StatusBadge } from '@/components/ui/status-badge';

interface WorkspaceHeaderProps {
  onMenu: () => void;
  onSearch: () => void;
}

export default function WorkspaceHeader({ onMenu, onSearch }: WorkspaceHeaderProps) {
  const location = useLocation();

  const current = navigationItems.find((item) => item.path === location.pathname);

  return (
    <div className="flex h-[76px] items-center justify-between gap-3 border-b border-border bg-card px-5 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenu}
          className="flex size-9 items-center justify-center rounded-lg border border-border bg-card lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={18} />
        </button>

        <div className="flex min-w-0 items-center gap-2 text-xs">
          <span className="hidden text-muted-foreground sm:inline">Workspace</span>

          <ChevronRight size={13} className="hidden text-muted-foreground sm:block" />

          <span className="truncate font-medium">{current?.title ?? 'Page not found'}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onSearch}
          className="flex cursor-pointer items-center gap-3 rounded-lg border border-border bg-card px-3 py-2.5 text-xs text-muted-foreground hover:bg-secondary"
          aria-label="Search workspace"
        >
          <span className="hidden md:inline">Quick navigation</span>

          <span className="flex items-center gap-1 rounded border border-border px-1.5 py-1 font-mono text-[10px]">
            <Command size={11} /> K
          </span>
        </button>

        <div className="hidden sm:block">
          <StatusBadge status="neutral">Simulation</StatusBadge>
        </div>

        <AccountControl />
      </div>
    </div>
  );
}
