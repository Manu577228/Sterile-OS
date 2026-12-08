export type ImplantLedgerStatus =
  'draft' | 'review_required' | 'pending_confirmation' | 'documented' | 'superseded' | 'abandoned';

export type StaffRequestStatus = 'pending' | 'acknowledged' | 'cancelled';

export interface SimulationRunRecord {
  id: string;
  startRevision: number;
  endRevision: number | null;
  createdAt: string;
  closedAt: string | null;
}

export interface ImplantLedgerRecord {
  id: string;
  runId: string;
  version: number;
  size: number;
  lot: string;
  status: ImplantLedgerStatus;
  createdRevision: number;
  createdAt: string;
  documentedAt: string | null;
  supersededAt: string | null;
}

export interface StaffRequestRecord {
  id: string;
  runId: string;
  status: StaffRequestStatus;

  requestedBy: string;
  requestedRevision: number;
  requestedAt: string;

  acknowledgedBy: string | null;
  acknowledgedRevision: number | null;
  acknowledgedAt: string | null;

  cancelledRevision: number | null;
  cancelledAt: string | null;
}

export interface LedgerSnapshot {
  sessionId: string;
  revision: number;

  runs: SimulationRunRecord[];
  implants: ImplantLedgerRecord[];
  staffRequests: StaffRequestRecord[];
  notifications: NotificationRecord[];

  totals: {
    runs: number;
    implants: number;
    staffRequests: number;
    notifications: number;
  };

  limit: number;
}

export type NotificationStatus = 'pending' | 'processing' | 'delivered' | 'failed';

export interface NotificationRecord {
  id: string;
  requestId: string;
  runId: string;
  eventType: string;
  status: NotificationStatus;
  transport: 'mock' | 'twilio_sms';
  smsState?: string | null;
  attempts: number;
  availableAt: string;
  lockedUntil: string | null;
  deliveredAt: string | null;
  providerReceipt: string | null;
  lastErrorCode: string | null;
  createdAt: string;
}
