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

import type { ComponentProps } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const statusVariants = cva(
  [
    'inline-flex items-center gap-2',
    'rounded-full border px-2.5 py-1',
    'font-mono text-[10px] font-normal',
    'uppercase tracking-wider',
    'whitespace-nowrap',
  ].join(' '),
  {
    variants: {
      status: {
        neutral: 'border-border bg-secondary text-muted-foreground',

        success: 'border-[#cce4d8] bg-[#eaf4ef] text-[#286b55]',

        active: 'border-[#d7e0ff] bg-[#edf1ff] text-[#2457ff]',

        warning: 'border-[#eedcb9] bg-[#fff5e5] text-[#8c5817]',

        critical: 'border-[#f1c8ce] bg-[#fff1f2] text-[#b51b2e]',
      },
    },

    defaultVariants: {
      status: 'neutral',
    },
  },
);

interface StatusBadgeProps extends ComponentProps<'span'>, VariantProps<typeof statusVariants> {
  pulse?: boolean;
}

export function StatusBadge({
  status,
  pulse = false,
  className,
  children,
  ...props
}: StatusBadgeProps) {
  return (
    <span className={cn(statusVariants({ status }), className)} {...props}>
      <span
        aria-hidden="true"
        className={cn(
          'size-1.5 shrink-0 rounded-full bg-current',
          pulse && 'motion-safe:animate-pulse',
        )}
      />

      {children}
    </span>
  );
}
