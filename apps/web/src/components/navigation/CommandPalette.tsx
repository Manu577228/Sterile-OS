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

import { useEffect, useRef, useState } from 'react';
import { Search, ArrowUpRight, X } from 'lucide-react';
import { useNavigate } from 'react-router';

import { navigationItems } from '@/config/navigation';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export default function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState('');

  const navigate = useNavigate();

  const results = navigationItems.filter((item) =>
    item.title.toLowerCase().includes(query.trim().toLowerCase()),
  );

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (open) {
      if (!dialog.open) dialog.showModal();
      inputRef.current?.focus();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  function select(path: string) {
    navigate(path);
    setQuery('');
    onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="Workspace navigation"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 m-auto w-[min(92vw,580px)] max-w-none overflow-hidden rounded-xl border border-border bg-card p-0 text-foreground shadow-floating backdrop:bg-black/25 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center gap-3 border-b border-border p-5">
        <Search size={20} className="text-muted-foreground" />

        <input
          ref={inputRef}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && results[0]) {
              event.preventDefault();
              select(results[0].path);
            }
          }}
          placeholder="Search workspace..."
          aria-label="Search destinations"
          className="min-w-0 flex-1 border-0 bg-transparent font-sans text-sm outline-none"
        />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation search"
          className="rounded-md border-0 bg-transparent p-2 text-muted-foreground"
        >
          <X size={17} />
        </button>
      </div>

      <div className="workspace-scrollbar max-h-[50vh] overflow-y-auto p-3">
        <div className="px-3 py-2 font-mono text-[10px] tracking-wider text-muted-foreground">
          QUICK NAVIGATION
        </div>

        {results.map((item) => {
          const Icon = item.icon;

          return (
            <button
              type="button"
              key={item.path}
              onClick={() => select(item.path)}
              className="flex w-full cursor-pointer items-center gap-3 rounded-lg border-0 bg-transparent px-3 py-3 text-left text-sm text-foreground hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent"
            >
              <Icon size={17} strokeWidth={1.6} />

              <span className="flex-1">{item.title}</span>

              <ArrowUpRight size={14} />
            </button>
          );
        })}

        {results.length === 0 && (
          <div className="px-4 py-10 text-center text-sm text-muted-foreground">
            No matching destinations.
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-border px-5 py-3 font-mono text-[10px] text-muted-foreground">
        <span>Enter to open first result</span>
        <span>ESC TO CLOSE</span>
      </div>
    </dialog>
  );
}
