import { randomUUID } from 'node:crypto';

import { OutboxRepository } from './outbox-repository.js';

export type MockOutcome = 'success' | 'temporary_failure' | 'permanent_failure';

export type WorkerResult = 'idle' | 'mock_delivered' | 'failure_recorded' | 'not_delivered';

export class MockNotificationWorker {
  private readonly workerId = `mock-worker-${randomUUID()}`;

  constructor(
    private readonly repository: OutboxRepository,
    private readonly sessionId: string,
  ) {}

  async runOnce(outcome: MockOutcome = 'success'): Promise<WorkerResult> {
    if (
      outcome !== 'success' &&
      outcome !== 'temporary_failure' &&
      outcome !== 'permanent_failure'
    ) {
      throw new Error('Invalid mock outcome');
    }

    await this.repository.recoverExpired(this.sessionId);

    const job = await this.repository.claim(this.sessionId, this.workerId);

    if (!job) {
      return 'idle';
    }

    if (outcome === 'success') {
      const completed = await this.repository.completeMock(job);

      return completed ? 'mock_delivered' : 'not_delivered';
    }

    const recorded = await this.repository.fail(
      job,
      outcome === 'temporary_failure' ? 'MOCK_TEMPORARY_FAILURE' : 'MOCK_PERMANENT_FAILURE',
    );

    return recorded ? 'failure_recorded' : 'not_delivered';
  }
}
