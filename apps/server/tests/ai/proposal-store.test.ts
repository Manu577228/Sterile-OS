import { test } from 'node:test';
import assert from 'node:assert/strict';

import { ProposalStore, type ProposalActor } from '../../src/ai/services/proposal-store.js';

const surgeon: ProposalActor = {
  userId: 'surgeon-001',
  sessionId: 'session-001',
  workspaceId: 'workspace-001',
  role: 'surgeon',
};

const decision = {
  expectedVersion: 12,
  command: {
    type: 'capture',
    size: 4,
    lot: '8842-A',
  },
};

function fixture() {
  let now = 1000;

  const store = new ProposalStore<typeof decision>({
    ttlMs: 120_000,
    maxEntries: 5,
    now: () => now,
  });

  return {
    store,
    advance: (ms: number) => {
      now += ms;
    },
  };
}

test('creates a valid unique proposal', () => {
  const { store } = fixture();

  const first = store.create(surgeon, decision);
  const second = store.create(surgeon, decision);

  assert.notEqual(first.id, second.id);
  assert.equal(second.expiresAt, 121000);
  assert.equal(second.decision.expectedVersion, 12);
});

test('owner can retrieve proposal', () => {
  const { store } = fixture();

  const entry = store.create(surgeon, decision);

  assert.deepEqual(store.get(entry.id, surgeon), entry);
});

test('blocks different user', () => {
  const { store } = fixture();
  const entry = store.create(surgeon, decision);

  assert.equal(
    store.get(entry.id, {
      ...surgeon,
      userId: 'attacker',
    }),
    null,
  );
});

test('blocks different authentication session', () => {
  const { store } = fixture();
  const entry = store.create(surgeon, decision);

  assert.equal(
    store.consume(entry.id, {
      ...surgeon,
      sessionId: 'another-session',
    }),
    null,
  );

  assert.ok(store.get(entry.id, surgeon));
});

test('blocks cross-workspace approval', () => {
  const { store } = fixture();
  const entry = store.create(surgeon, decision);

  assert.equal(
    store.consume(entry.id, {
      ...surgeon,
      workspaceId: 'workspace-002',
    }),
    null,
  );

  assert.ok(store.get(entry.id, surgeon));
});

test('blocks role mismatch', () => {
  const { store } = fixture();
  const entry = store.create(surgeon, decision);

  assert.equal(
    store.consume(entry.id, {
      ...surgeon,
      role: 'observer',
    }),
    null,
  );
});

test('proposal can only be consumed once', () => {
  const { store } = fixture();
  const entry = store.create(surgeon, decision);

  assert.ok(store.consume(entry.id, surgeon));
  assert.equal(store.consume(entry.id, surgeon), null);
});

test('proposal expires after its TTL', () => {
  const { store, advance } = fixture();
  const entry = store.create(surgeon, decision);

  advance(120_000);

  assert.equal(store.get(entry.id, surgeon), null);
  assert.equal(store.consume(entry.id, surgeon), null);
  assert.equal(store.size, 0);
});

test('new proposal invalidates previous proposal', () => {
  const { store } = fixture();

  const first = store.create(surgeon, decision);

  const second = store.create(surgeon, {
    ...decision,
    expectedVersion: 13,
  });

  assert.equal(store.get(first.id, surgeon), null);
  assert.ok(store.get(second.id, surgeon));
  assert.equal(store.size, 1);
});

test('new instruction can invalidate pending proposal', () => {
  const { store } = fixture();
  const entry = store.create(surgeon, decision);

  assert.equal(store.invalidate(surgeon), 1);
  assert.equal(store.consume(entry.id, surgeon), null);
});

test('reject permanently invalidates proposal', () => {
  const { store } = fixture();
  const entry = store.create(surgeon, decision);

  assert.equal(store.reject(entry.id, surgeon), true);
  assert.equal(store.reject(entry.id, surgeon), false);
  assert.equal(store.get(entry.id, surgeon), null);
});

test('unauthorized rejection preserves proposal', () => {
  const { store } = fixture();
  const entry = store.create(surgeon, decision);

  assert.equal(
    store.reject(entry.id, {
      ...surgeon,
      userId: 'attacker',
    }),
    false,
  );

  assert.ok(store.get(entry.id, surgeon));
});

test('returned objects cannot mutate stored proposal', () => {
  const { store } = fixture();
  const entry = store.create(surgeon, decision);

  entry.decision.command.size = 99;
  entry.actor.role = 'admin';

  const stored = store.get(entry.id, surgeon);

  assert.equal(stored?.decision.command.size, 4);
  assert.equal(stored?.actor.role, 'surgeon');
});

test('invalid revision is rejected', () => {
  const { store } = fixture();

  for (const version of [-1, 1.5, NaN, Infinity]) {
    assert.throws(() => {
      store.create(surgeon, {
        ...decision,
        expectedVersion: version,
      });
    });
  }
});

test('different workspaces remain independent', () => {
  const { store } = fixture();

  const other = {
    ...surgeon,
    workspaceId: 'workspace-002',
  };

  const first = store.create(surgeon, decision);
  const second = store.create(other, decision);

  assert.ok(store.get(first.id, surgeon));
  assert.ok(store.get(second.id, other));
  assert.equal(store.size, 2);
});

test('capacity limit fails closed', () => {
  const { store } = fixture();

  for (let i = 0; i < 5; i++) {
    store.create(
      {
        ...surgeon,
        userId: `user-${i}`,
      },
      decision,
    );
  }

  assert.throws(() => store.create(surgeon, decision), /capacity exceeded/);

  assert.equal(store.size, 5);
});

test('expired entries release capacity', () => {
  const { store, advance } = fixture();

  for (let i = 0; i < 5; i++) {
    store.create(
      {
        ...surgeon,
        userId: `user-${i}`,
      },
      decision,
    );
  }

  advance(120_001);

  assert.ok(store.create(surgeon, decision));
  assert.equal(store.size, 1);
});

test('invalid actor is rejected', () => {
  const { store } = fixture();

  assert.throws(() => {
    store.create(
      {
        ...surgeon,
        userId: '',
      },
      decision,
    );
  });
});

test('invalid role is rejected', () => {
  const { store } = fixture();

  assert.throws(() => {
    store.create(
      {
        ...surgeon,
        role: 'unknown',
      },
      decision,
    );
  });
});
