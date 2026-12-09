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

import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router';

import { motion, MotionConfig } from 'motion/react';

import Sidebar from '@/components/navigation/Sidebar';
import WorkspaceHeader from '@/components/navigation/WorkspaceHeader';
import CommandPalette from '@/components/navigation/CommandPalette';

export default function WorkspaceLayout() {
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem('sterile-sidebar') === 'collapsed',
  );

  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('sterile-sidebar', collapsed ? 'collapsed' : 'expanded');
  }, [collapsed]);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((current) => !current);
      }

      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    }

    window.addEventListener('keydown', handleKey);

    return () => {
      window.removeEventListener('keydown', handleKey);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-background text-foreground">
        <motion.div
          initial={false}
          animate={{
            width: collapsed ? 76 : 248,
          }}
          transition={{
            duration: 0.2,
            ease: 'easeInOut',
          }}
          className="fixed inset-y-0 left-0 z-40 hidden overflow-hidden border-r border-border lg:block"
        >
          <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((current) => !current)} />
        </motion.div>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 border-0 bg-black/30"
            />

            <div className="relative h-full w-[min(280px,85vw)] shadow-floating">
              <Sidebar
                collapsed={false}
                onToggle={() => setMobileOpen(false)}
                onNavigate={() => setMobileOpen(false)}
              />
            </div>
          </div>
        )}

        <div
          className="workspace-content min-h-screen"
          style={
            {
              '--workspace-sidebar-width': collapsed ? '76px' : '248px',
            } as React.CSSProperties
          }
        >
          <div className="sticky top-0 z-30">
            <WorkspaceHeader
              onMenu={() => setMobileOpen(true)}
              onSearch={() => setPaletteOpen(true)}
            />
          </div>

          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="mx-auto max-w-[1700px] px-5 py-7 lg:px-9 lg:py-9"
          >
            <Outlet />
          </motion.div>
        </div>

        <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      </div>
    </MotionConfig>
  );
}
