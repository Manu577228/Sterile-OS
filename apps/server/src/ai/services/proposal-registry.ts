import { ProposalStore } from './proposal-store.js';

import type { GatewayDecision } from '../safety/intent-gateway.js';

export type AuthorizedProposal = Extract<GatewayDecision, { status: 'proposal' }>;

export const proposalRegistry = new ProposalStore<AuthorizedProposal>({
  ttlMs: 120_000,
  maxEntries: 1000,
});
