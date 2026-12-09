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

const statuses: Record<string, { label: string; style: string }> = {
  draft: {
    label: 'Draft',
    style: 'bg-blue-50 text-blue-700',
  },
  pending_confirmation: {
    label: 'Pending confirmation',
    style: 'bg-amber-50 text-amber-800',
  },
  review_required: {
    label: 'Review required',
    style: 'bg-red-50 text-red-700',
  },
  documented: {
    label: 'Documented',
    style: 'bg-emerald-50 text-emerald-700',
  },
  superseded: {
    label: 'Superseded',
    style: 'bg-neutral-100 text-neutral-600',
  },
  abandoned: {
    label: 'Abandoned',
    style: 'bg-neutral-100 text-neutral-600',
  },
  pending: {
    label: 'Pending',
    style: 'bg-amber-50 text-amber-800',
  },
  acknowledged: {
    label: 'Acknowledged',
    style: 'bg-emerald-50 text-emerald-700',
  },
  cancelled: {
    label: 'Cancelled',
    style: 'bg-neutral-100 text-neutral-600',
  },
};

export function LedgerStatus({ status }: { status: string }) {
  const item = statuses[status] ?? {
    label: status,
    style: 'bg-neutral-100 text-neutral-600',
  };

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${item.style}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />

      {item.label}
    </span>
  );
}
