import type { State } from '@sterile/core';

export function summarizeWorkspace(state: State): string {
  const draft = state.draft;

  const pending = Math.max(0, state.requests - state.acknowledged);

  if (!draft) {
    return 'There is no active implant record in this synthetic workspace.';
  }

  const labels: Record<string, string> = {
    draft: 'awaiting verification',
    review_required: 'requiring safety review',
    pending_confirmation: 'awaiting human confirmation',
    documented: 'documented',
  };

  const status = labels[draft.status] ?? draft.status;

  return [
    `The implant is size ${draft.size}, lot ${draft.lot}.`,
    `The record is currently ${status}.`,
    pending > 0
      ? `There are ${pending} pending staff review requests.`
      : 'There are no pending staff review requests.',
  ].join(' ');
}
