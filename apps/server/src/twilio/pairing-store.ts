import {
  randomInt,
  createHash,
} from 'node:crypto';

export interface PairingActor {
  userId: string;
  sessionId: string;
  workspaceId: string;
  role: string;
}

interface PendingPairing {
  actor: PairingActor;
  expiresAt: number;
}

interface CallBinding {
  actor: PairingActor;
  expiresAt: number;
}

export class PairingStore {
  private readonly pending =
    new Map<string, PendingPairing>();

  private readonly bindings =
    new Map<string, CallBinding>();

  private readonly attempts =
    new Map<string, number>();

  private readonly failedAttempts: number[] = [];

  constructor(
    private readonly now = () => Date.now(),
    private readonly generateCode = () =>
      randomInt(0, 1000000)
        .toString()
        .padStart(6, '0'),
  ) {}

  private hash(code: string): string {
    return createHash('sha256')
      .update(code)
      .digest('hex');
  }

  private cleanup(): void {
    const now = this.now();

    for (const [key, value] of this.pending) {
      if (value.expiresAt <= now) {
        this.pending.delete(key);
      }
    }

    for (const [key, value] of this.bindings) {
      if (value.expiresAt <= now) {
        this.bindings.delete(key);
      }
    }

    while (
      this.failedAttempts.length &&
      this.failedAttempts[0] <= now - 120000
    ) {
      this.failedAttempts.shift();
    }
  }

  issue(actor: PairingActor): {
    code: string;
    expiresAt: number;
  } {
    this.cleanup();

    if (!['surgeon', 'nurse'].includes(actor.role)) {
      throw new Error('PAIRING_ROLE_FORBIDDEN');
    }

    if (
      !actor.userId ||
      !actor.sessionId ||
      !actor.workspaceId
    ) {
      throw new Error('INVALID_ACTOR');
    }

    for (const [key, value] of this.pending) {
      if (
        value.actor.userId === actor.userId &&
        value.actor.sessionId === actor.sessionId &&
        value.actor.workspaceId === actor.workspaceId
      ) {
        this.pending.delete(key);
      }
    }

    if (this.pending.size >= 20) {
      throw new Error('PAIRING_CAPACITY');
    }

    for (let i = 0; i < 20; i++) {
      const code = this.generateCode();

      if (!/^\d{6}$/.test(code)) {
        throw new Error('INVALID_GENERATOR');
      }

      const key = this.hash(code);

      if (this.pending.has(key)) {
        continue;
      }

      const expiresAt = this.now() + 120000;

      this.pending.set(key, {
        actor: { ...actor },
        expiresAt,
      });

      return { code, expiresAt };
    }

    throw new Error('PAIRING_UNAVAILABLE');
  }

  redeem(
    callSid: string,
    code: string,
  ): PairingActor | null {
    this.cleanup();

    if (!/^CA[a-fA-F0-9]{32}$/.test(callSid)) {
      return null;
    }

    if (
      this.bindings.has(callSid) ||
      this.failedAttempts.length >= 10
    ) {
      return null;
    }

    const attempts = this.attempts.get(callSid) ?? 0;

    if (attempts >= 3) {
      return null;
    }

    if (
      !this.attempts.has(callSid) &&
      this.attempts.size >= 1000
    ) {
      return null;
    }

    this.attempts.set(callSid, attempts + 1);

    const key = this.hash(code);

    const record = /^\d{6}$/.test(code)
      ? this.pending.get(key)
      : undefined;

    if (!record) {
      this.failedAttempts.push(this.now());
      return null;
    }

    if (this.bindings.size >= 100) {
      return null;
    }

    this.pending.delete(key);

    this.bindings.set(callSid, {
      actor: { ...record.actor },
      expiresAt: this.now() + 600000,
    });

    this.attempts.set(callSid, 3);

    return { ...record.actor };
  }

  getActor(callSid: string): PairingActor | null {
    this.cleanup();

    const binding = this.bindings.get(callSid);

    return binding
      ? { ...binding.actor }
      : null;
  }


  // PAIRING_STATUS_V1

  private matchesActor(
    first: PairingActor,
    second: PairingActor,
  ): boolean {
    return (
      first.userId === second.userId &&
      first.sessionId === second.sessionId &&
      first.workspaceId === second.workspaceId &&
      first.role === second.role
    );
  }

  getStatus(actor: PairingActor): {
    status: 'connected' | 'pending' | 'disconnected';
    expiresAt: number | null;
  } {
    this.cleanup();

    for (const binding of this.bindings.values()) {
      if (this.matchesActor(binding.actor, actor)) {
        return {
          status: 'connected',
          expiresAt: binding.expiresAt,
        };
      }
    }

    for (const pending of this.pending.values()) {
      if (this.matchesActor(pending.actor, actor)) {
        return {
          status: 'pending',
          expiresAt: pending.expiresAt,
        };
      }
    }

    return {
      status: 'disconnected',
      expiresAt: null,
    };
  }

  disconnectActor(actor: PairingActor): void {
    for (const [key, value] of this.pending) {
      if (this.matchesActor(value.actor, actor)) {
        this.pending.delete(key);
      }
    }

    for (const [key, value] of this.bindings) {
      if (this.matchesActor(value.actor, actor)) {
        this.bindings.delete(key);
      }
    }
  }

  revoke(callSid: string): void {
    this.bindings.delete(callSid);
  }

  revokeSession(sessionId: string): void {
    for (const [key, value] of this.pending) {
      if (value.actor.sessionId === sessionId) {
        this.pending.delete(key);
      }
    }

    for (const [key, value] of this.bindings) {
      if (value.actor.sessionId === sessionId) {
        this.bindings.delete(key);
      }
    }
  }
}

export const pairingStore = new PairingStore();
