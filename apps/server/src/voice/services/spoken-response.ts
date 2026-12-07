import type { GatewayDecision } from '../../ai/safety/intent-gateway.js';

export function formatSpokenResponse(decision: GatewayDecision): string {
  switch (decision.status) {
    case 'proposal': {
      const { intent } = decision;

      switch (decision.command) {
        case 'capture':
        case 'correct': {
          const lot = (intent.lot ?? '')
            .split('')
            .map((character) => (character === '-' ? ',' : character))
            .join(' ');

          const action = decision.command === 'capture' ? 'capture' : 'correction';

          return (
            `I've prepared an implant ${action} proposal. ` +
            `Size ${intent.size}. Lot ${lot}. ` +
            'Please review and approve the details.'
          );
        }

        case 'verify':
          return 'Your verification request is ready. ' + 'Please approve it before I proceed.';

        case 'confirm':
          return 'Your documentation confirmation is ready. ' + 'Please review and approve it.';

        case 'dispatch':
          return (
            "I've prepared a request for staff assistance. " +
            'Please approve the request before dispatch.'
          );

        case 'acknowledge':
          return 'Your acknowledgment is ready. ' + 'Please approve it to update the staff ledger.';
      }
    }

    case 'query':
      return (
        'I understand your status request. ' +
        'You can review the current implant information ' +
        'in your workspace.'
      );

    case 'clarification':
      return (
        'Could you clarify your instruction? ' +
        'For implant documentation, please provide ' +
        'both the size and lot number.'
      );

    case 'rejected':
      switch (decision.code) {
        case 'CATALOG_MISMATCH':
          return (
            'The implant details do not match our ' +
            'synthetic demonstration catalog. ' +
            'Please check the size and lot number.'
          );

        case 'ROLE_FORBIDDEN':
          return (
            'Your assigned role does not permit ' + 'this operation. No changes have been made.'
          );

        default:
          return (
            'I cannot process that instruction ' + 'within the supported documentation workflow.'
          );
      }
  }
}
