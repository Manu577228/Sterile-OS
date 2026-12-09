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

import { ArrowLeft, Construction } from 'lucide-react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';

interface DevelopmentPageProps {
  title: string;
}

export default function DevelopmentPage({ title }: DevelopmentPageProps) {
  return (
    <div>
      <div className="type-label text-muted-foreground">STERILE OS / Workspace</div>

      <h1 className="type-heading mt-3">
        {title}
        <span className="text-electric">.</span>
      </h1>

      <div className="mt-8 flex min-h-[420px] flex-col items-center justify-center rounded-feature border border-border bg-card p-8 text-center">
        <div className="mb-6 flex size-20 items-center justify-center rounded-2xl bg-secondary">
          <Construction size={36} strokeWidth={1.3} />
        </div>

        <StatusBadge status="warning">Planned module</StatusBadge>

        <div className="mt-5 font-display text-2xl font-semibold">{title}</div>

        <div className="mb-7 mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
          This module is not yet implemented. Existing operational functionality remains available
          in the command center.
        </div>

        <Button asChild variant="outline">
          <Link to="/">
            <ArrowLeft />
            Back to overview
          </Link>
        </Button>
      </div>
    </div>
  );
}
