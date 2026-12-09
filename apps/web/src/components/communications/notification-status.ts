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

import type { NotificationRecord } from '@sterile/core';

export function notificationLabel(record: NotificationRecord): string {
  if (record.transport === 'twilio_sms') {
    if (record.status === 'delivered') return 'SMS delivered';
    if (record.status === 'failed') return record.smsState === 'unknown' ? 'SMS outcome unknown' : record.lastErrorCode === 'REQUEST_CLOSED' ? 'Suppressed' : 'SMS failed';
    if (record.smsState === 'sent') return 'SMS sent · awaiting receipt';
    if (record.smsState === 'accepted' || record.smsState === 'queued') return 'SMS accepted · not delivered';
    return 'SMS submitting';
  }
  if (record.status === 'delivered') {
    return 'Mock delivered';
  }

  if (record.status === 'processing') {
    return 'Processing';
  }

  if (record.status === 'pending') {
    return record.attempts > 0 ? 'Retry queued' : 'Queued';
  }

  switch (record.lastErrorCode) {
    case 'REQUEST_CLOSED':
      return 'Suppressed';

    case 'ATTEMPTS_EXHAUSTED':
      return 'Retries exhausted';

    case 'MOCK_PERMANENT_FAILURE':
      return 'Permanent failure';

    default:
      return 'Failed';
  }
}

export function notificationTone(record: NotificationRecord): string {
  if (record.status === 'delivered') {
    return 'bg-emerald-50 text-emerald-700';
  }

  if (record.status === 'processing') {
    return 'bg-amber-50 text-amber-800';
  }

  if (record.status === 'pending') {
    return 'bg-blue-50 text-blue-700';
  }

  if (record.lastErrorCode === 'REQUEST_CLOSED') {
    return 'bg-neutral-100 text-neutral-600';
  }

  return 'bg-red-50 text-red-700';
}

export function isExpiredLease(record: NotificationRecord, now = Date.now()): boolean {
  if (record.transport !== 'mock' || record.status !== 'processing' || !record.lockedUntil) {
    return false;
  }

  const expires = Date.parse(record.lockedUntil);

  return Number.isFinite(expires) && expires <= now;
}
