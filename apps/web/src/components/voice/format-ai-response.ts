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

import type { AIResponse } from '../../services/ai-service';

const commandLabels: Record<string, string> = {
  capture: 'Implant capture',
  correct: 'Implant correction',
  verify: 'Implant verification',
  confirm: 'Documentation confirmation',
  dispatch: 'Staff assistance',
  acknowledge: 'Staff acknowledgment',
};

export function formatAIResponse(response: AIResponse): string {
  const { decision, intent } = response;

  switch (decision.status) {
    case 'proposal': {
      const label = commandLabels[decision.command] ?? 'Action';

      const details =
        intent.size !== null && intent.lot !== null
          ? ` Size ${intent.size}, lot ${intent.lot}.`
          : '';

      return (
        `${label} proposal prepared.${details} ` +
        'Human approval is required. ' +
        'No workspace changes have been made.'
      );
    }

    case 'query':
      return (
        `Status request recognized at workspace ` +
        `revision ${response.revision}. ` +
        'No workspace changes have been made.'
      );

    case 'clarification':
      return (
        'Please clarify your instruction. ' +
        'For implant capture or correction, provide ' +
        'both the size and lot identifier.'
      );

    case 'rejected':
      switch (decision.code) {
        case 'CATALOG_MISMATCH':
          return (
            'Instruction rejected: implant details ' +
            'do not match the supported synthetic fixtures.'
          );

        case 'ROLE_FORBIDDEN':
          return 'Instruction rejected: your assigned role ' + 'does not permit this operation.';

        case 'UNSUPPORTED_INTENT':
          return 'This instruction is outside the supported ' + 'documentation workflow.';

        default:
          return (
            'Instruction rejected by deterministic validation. ' + 'No changes have been made.'
          );
      }
  }
}
