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

import { Activity, PanelLeftClose, PanelLeftOpen } from 'lucide-react';

import { NavLink } from 'react-router';

import { navigation } from '@/config/navigation';
import { cn } from '@/lib/utils';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  onNavigate?: () => void;
}

export default function Sidebar({ collapsed, onToggle, onNavigate }: SidebarProps) {
  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex h-[84px] shrink-0 items-center justify-between border-b border-border px-5">
        <NavLink
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-3 no-underline"
          aria-label="STERILE OS home"
        >
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Activity size={21} strokeWidth={1.7} />
          </div>

          {!collapsed && (
            <div>
              <div className="font-display text-xl font-semibold tracking-tight">
                sterile<span className="text-electric">.</span>os
              </div>

              <div className="font-mono text-[8px] tracking-[0.14em] text-muted-foreground">
                SURGICAL SYSTEMS
              </div>
            </div>
          )}
        </NavLink>
      </div>

      <div className="workspace-scrollbar min-h-0 flex-1 overflow-y-auto px-3 py-5">
        {navigation.map((group) => (
          <div key={group.label} className="mb-6">
            {!collapsed && (
              <div className="mb-2 px-3 font-mono text-[9px] uppercase tracking-[0.13em] text-muted-foreground">
                {group.label}
              </div>
            )}

            <div className="flex flex-col gap-1">
              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    onClick={onNavigate}
                    title={collapsed ? item.title : undefined}
                    aria-label={item.title}
                    className={({ isActive }) =>
                      cn(
                        'relative flex min-h-10 items-center',
                        'gap-3 rounded-lg px-3 py-2',
                        'text-[12px] font-medium no-underline',
                        'transition-colors duration-150',
                        'focus-visible:outline-2 focus-visible:outline-ring',
                        collapsed && 'justify-center px-0',
                        isActive
                          ? 'bg-accent text-accent-foreground'
                          : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                      )
                    }
                  >
                    <Icon size={17} strokeWidth={1.65} className="shrink-0" />

                    {!collapsed && <span>{item.title}</span>}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="shrink-0 border-t border-border p-3">
        {!collapsed && (
          <div className="mb-3 rounded-lg bg-secondary p-3">
            <div className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-sage" />

              <span className="font-mono text-[10px]">SIMULATION MODE</span>
            </div>

            <div className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
              Synthetic data only. Not for clinical use.
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
          className={cn(
            'flex w-full cursor-pointer items-center gap-3',
            'rounded-lg border-0 bg-transparent px-3 py-3',
            'text-xs text-muted-foreground',
            'hover:bg-secondary hover:text-foreground',
            collapsed && 'justify-center px-0',
          )}
        >
          {collapsed ? (
            <PanelLeftOpen size={17} />
          ) : (
            <>
              <PanelLeftClose size={17} />
              Collapse workspace
            </>
          )}
        </button>
      </div>
    </div>
  );
}
