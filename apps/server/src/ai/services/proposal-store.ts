import { randomUUID } from 'node:crypto';

export interface ProposalActor {
  userId: string;
  sessionId: string;
  workspaceId: string;
  role: string;
}

export interface VersionedProposal {
  expectedVersion: number;
}

export interface StoredProposal<T> {
  id: string;
  actor: ProposalActor;
  decision: T;
  createdAt: number;
  expiresAt: number;
}

interface StoreOptions {
  ttlMs?: number;
  maxEntries?: number;
  now?: () => number;
}

export class ProposalStore<T extends VersionedProposal> {
  private readonly entries = new Map<string, StoredProposal<T>>();

  private readonly ttlMs: number;
  private readonly maxEntries: number;
  private readonly now: () => number;

  constructor(options: StoreOptions = {}) {
    this.ttlMs = options.ttlMs ?? 120_000;
    this.maxEntries = options.maxEntries ?? 1000;
    this.now = options.now ?? Date.now;

    if (
      !Number.isSafeInteger(this.ttlMs) ||
      this.ttlMs <= 0 ||
      !Number.isSafeInteger(this.maxEntries) ||
      this.maxEntries <= 0
    ) {
      throw new Error('Invalid proposal store configuration.');
    }
  }

  private sameScope(a: ProposalActor, b: ProposalActor): boolean {
    return a.userId === b.userId && a.sessionId === b.sessionId && a.workspaceId === b.workspaceId;
  }

  private sameActor(a: ProposalActor, b: ProposalActor): boolean {
    return this.sameScope(a, b) && a.role === b.role;
  }

  private validateActor(actor: ProposalActor): void {
    const fields = [actor.userId, actor.sessionId, actor.workspaceId, actor.role];

    if (fields.some((value) => typeof value !== 'string' || !value.trim() || value.length > 256)) {
      throw new Error('Invalid proposal actor.');
    }

    if (!['surgeon', 'nurse', 'admin', 'observer'].includes(actor.role)) {
      throw new Error('Invalid proposal actor role.');
    }
  }

  purgeExpired(): number {
    const now = this.now();
    let removed = 0;

    for (const [id, entry] of this.entries) {
      if (entry.expiresAt <= now) {
        this.entries.delete(id);
        removed++;
      }
    }

    return removed;
  }

  get size(): number {
    this.purgeExpired();
    return this.entries.size;
  }

  invalidate(actor: ProposalActor): number {
    this.validateActor(actor);

    let removed = 0;

    for (const [id, entry] of this.entries) {
      if (this.sameScope(entry.actor, actor)) {
        this.entries.delete(id);
        removed++;
      }
    }

    return removed;
  }

  create(actor: ProposalActor, decision: T): StoredProposal<T> {
    this.validateActor(actor);

    if (!Number.isSafeInteger(decision.expectedVersion) || decision.expectedVersion < 0) {
      throw new Error('Invalid proposal revision.');
    }

    const safeActor = structuredClone(actor);
    const safeDecision = structuredClone(decision);

    this.purgeExpired();

    // A newer instruction replaces the previous proposal.
    this.invalidate(actor);

    if (this.entries.size >= this.maxEntries) {
      throw new Error('Proposal store capacity exceeded.');
    }

    const createdAt = this.now();

    const entry: StoredProposal<T> = {
      id: randomUUID(),
      actor: safeActor,
      decision: safeDecision,
      createdAt,
      expiresAt: createdAt + this.ttlMs,
    };

    this.entries.set(entry.id, entry);

    return structuredClone(entry);
  }

  get(id: string, actor: ProposalActor): StoredProposal<T> | null {
    this.purgeExpired();

    const entry = this.entries.get(id);

    if (!entry || !this.sameActor(entry.actor, actor)) {
      return null;
    }

    return structuredClone(entry);
  }


  // PENDING_PROPOSAL_LOOKUP_V1

  findPending(actor: ProposalActor): StoredProposal<T> | null {
    for (const id of Array.from(this.entries.keys())) {
      const proposal = this.get(id, actor);

      if (proposal) {
        return proposal;
      }
    }

    return null;
  }

  consume(id: string, actor: ProposalActor): StoredProposal<T> | null {
    const entry = this.get(id, actor);

    if (!entry) {
      return null;
    }

    // No await between validation and consumption.
    this.entries.delete(id);

    return entry;
  }

  reject(id: string, actor: ProposalActor): boolean {
    return this.consume(id, actor) !== null;
  }
}
