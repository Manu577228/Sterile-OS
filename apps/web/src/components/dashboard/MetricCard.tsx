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

import type { LucideIcon } from 'lucide-react';

import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  label: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
  tone?: 'neutral' | 'blue' | 'red' | 'green';
}

const tones = {
  neutral: {
    icon: 'bg-secondary text-foreground',
    value: 'text-foreground',
  },
  blue: {
    icon: 'bg-electric-soft text-electric',
    value: 'text-electric',
  },
  red: {
    icon: 'bg-surgical-soft text-surgical',
    value: 'text-surgical',
  },
  green: {
    icon: 'bg-[#eaf4ef] text-sage',
    value: 'text-sage',
  },
};

export default function MetricCard({
  label,
  value,
  description,
  icon: Icon,
  tone = 'neutral',
}: MetricCardProps) {
  const theme = tones[tone];

  return (
    <Card className="relative overflow-hidden gap-0 p-5 lg:p-6">
      <div className="flex items-start justify-between gap-3">
        <span className="type-label text-muted-foreground">{label}</span>

        <div
          className={cn('flex size-10 shrink-0 items-center justify-center rounded-lg', theme.icon)}
        >
          <Icon size={19} strokeWidth={1.6} />
        </div>
      </div>

      <div className={cn('type-metric mt-6', theme.value)}>
        {typeof value === 'number' ? String(value).padStart(2, '0') : value}
      </div>

      <div className="mt-4 border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
        {description}
      </div>
    </Card>
  );
}
