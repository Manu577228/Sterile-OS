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

import {
  Activity,
  ArrowUpRight,
  AudioLines,
  Box,
  ClipboardList,
  Database,
  Network,
  Phone,
  ShieldCheck,
  Users,
} from 'lucide-react';

import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { useFont } from '@/hooks/useFont';

const capabilities = [
  {
    title: 'Implant management',
    label: 'Documentation / Ledger',
    icon: Database,
    description:
      'Review implant records, transaction history, component identifiers and documentation status.',
    path: '/implants',
    action: 'Open implant ledger',
  },
  {
    title: 'Safety and clinical review',
    label: 'Safety / Reviews',
    icon: ShieldCheck,
    description:
      'Run synthetic compatibility checks, identify discrepancies and require human approval before documentation.',
    path: '/command-center',
    action: 'Open safety workflow',
  },
  {
    title: 'Staff operations',
    label: 'Staff / Dispatch',
    icon: Users,
    description:
      'Coordinate nurse review requests and authenticated staff acknowledgements.',
    path: '/dispatch',
    action: 'Open staff dispatch',
  },
  {
    title: 'Notification history',
    label: 'Staff / Communications',
    icon: Phone,
    description: 'Inspect synthetic notification jobs, processing states and provider delivery receipts when available.',
    path: '/communications',
    action: 'Open communications',
  },
  {
    title: 'Audit and traceability',
    label: 'Audit / Operations',
    icon: ClipboardList,
    description:
      'Inspect the transaction activity timeline and review the history of surgical workspace operations.',
    path: '/command-center',
    action: 'View activity timeline',
  },
  {
    title: 'Voice and communications',
    label: 'Nova / Telephone',
    icon: AudioLines,
    description:
      'Use natural-language instructions, browser speech recognition and secure telephone pairing with human-approved proposals.',
    path: '/voice-playground',
    action: 'Open Nova intelligence',
  },
  {
    title: 'Anatomy and patient context',
    label: 'Anatomy / Synthetic case',
    icon: Box,
    description:
      'Explore illustrative three-dimensional anatomy within the predefined synthetic demonstration case.',
    path: '/anatomy',
    action: 'Explore anatomy',
  },
];

const integrations = [
  {
    title: 'Neon PostgreSQL',
    icon: Database,
    status: 'Persistent storage',
  },
  {
    title: 'Groq Intelligence',
    icon: AudioLines,
    status: 'Intent processing',
  },
  {
    title: 'Mithi Voice',
    icon: AudioLines,
    status: 'Local synthesis',
  },
  {
    title: 'Better Auth',
    icon: ShieldCheck,
    status: 'Role-based access',
  },
  {
    title: 'Twilio Voice',
    icon: Phone,
    status: 'ConversationRelay browser calls tested',
  },
  {
    title: 'Staff notifications',
    icon: Users,
    status: 'Synthetic outbox / live SMS pending',
  },
];

export default function Overview() {
  useFont('instrumentSerif');
  useFont('manrope');

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="type-label text-muted-foreground">
            Clinical operations / Workspace 01
          </div>

          <h1 className="type-heading mb-2 mt-3">
            Operational overview
            <span className="text-electric">.</span>
          </h1>

          <div className="text-sm text-muted-foreground">
            Your unified voice-first surgical workspace.
          </div>
        </div>

        <StatusBadge status="neutral">
          Demonstration environment
        </StatusBadge>
      </div>

      <div className="relative overflow-hidden rounded-feature border border-border bg-card p-7 lg:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              'radial-gradient(#c8c8c4 0.7px, transparent 0.7px)',
            backgroundSize: '20px 20px',
            maskImage: 'linear-gradient(to left, black, transparent 65%)',
          }}
        />

        <div className="relative max-w-3xl">
          <div className="type-label text-electric">
            Surgical intelligence system / 001
          </div>

          <div className="type-hero mt-7">Precision,</div>

          <div className="type-editorial mt-2 text-electric">
            without touch.
          </div>

          <div className="mt-6 max-w-lg text-sm leading-relaxed text-muted-foreground">
            Voice-first implant documentation, human-supervised
            transactions, interactive anatomy and coordinated
            surgical review workflows.
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/command-center">
                Enter command center
                <ArrowUpRight />
              </Link>
            </Button>

            <Button asChild variant="outline" size="lg">
              <Link to="/voice-playground">
                Launch Nova
                <AudioLines />
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <Activity size={24} strokeWidth={1.5}
            className="text-electric" />
          <div className="type-label text-muted-foreground">
            Demonstration workspace
          </div>
          <div className="type-metric">OR-04</div>
          <div className="text-xs text-muted-foreground">
            Synthetic case SYN-0084
          </div>
        </Card>

        <Card>
          <AudioLines size={24} strokeWidth={1.5}
            className="text-electric" />
          <div className="type-label text-muted-foreground">
            Voice intelligence
          </div>
          <div className="font-display text-2xl font-semibold">
            Nova
          </div>
          <div className="text-xs text-muted-foreground">
            Natural language / Human approval
          </div>
        </Card>

        <Card>
          <ShieldCheck size={24} strokeWidth={1.5}
            className="text-sage" />
          <div className="type-label text-muted-foreground">
            Data environment
          </div>
          <div className="type-metric">100%</div>
          <div className="text-xs text-muted-foreground">
            Synthetic demonstration data
          </div>
        </Card>
      </div>

      <section className="space-y-4">
        <div>
          <div className="type-label text-electric">
            Operational capabilities
          </div>
          <h2 className="mt-2 font-display text-2xl font-semibold">
            One connected workspace.
          </h2>
          <div className="mt-1 text-sm text-muted-foreground">
            Access the supported workflows from a single location.
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {capabilities.map((item) => {
            const Icon = item.icon;

            return (
              <Card key={item.title}>
                <Icon size={24} strokeWidth={1.5}
                  className="text-electric" />

                <div className="type-label text-muted-foreground">
                  {item.label}
                </div>

                <div className="font-display text-lg font-semibold">
                  {item.title}
                </div>

                <div className="text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </div>

                <Button asChild variant="outline">
                  <Link to={item.path}>
                    {item.action}
                    <ArrowUpRight />
                  </Link>
                </Button>
              </Card>
            );
          })}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="font-display text-lg font-semibold">
            Integration capabilities
          </div>

          <div className="space-y-4">
            {integrations.map((item) => {
              const Icon = item.icon;

              return (
                <div key={item.title}
                  className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 text-sm">
                    <Icon size={16} />
                    {item.title}
                  </div>

                  <StatusBadge status="neutral">
                    {item.status}
                  </StatusBadge>
                </div>
              );
            })}
          </div>

          <div className="text-xs leading-relaxed text-muted-foreground">
            Configured capabilities, not live service health.
            Telephone delivery and local synthesis depend on
            the deployment configuration.
          </div>
        </Card>

        <Card>
          <Network size={24} strokeWidth={1.5}
            className="text-electric" />

          <div className="font-display text-lg font-semibold">
            System architecture
          </div>

          <div className="space-y-3">
            {[
              '01 / Voice or text instruction',
              '02 / Structured intent extraction',
              '03 / Authorization and safety validation',
              '04 / Explicit human approval',
              '05 / Transactional persistence',
              '06 / Audit history and workspace updates',
            ].map((step) => (
              <div key={step}
                className="rounded-lg border border-border p-3 text-sm">
                {step}
              </div>
            ))}
          </div>

          <div className="text-xs leading-relaxed text-muted-foreground">
            AI prepares proposals. Authorized users approve
            transactions. Deterministic rules govern state changes.
          </div>
        </Card>
      </div>

      <div className="rounded-feature border border-border bg-card p-5">
        <div className="flex items-center gap-3">
          <ShieldCheck size={20} className="text-sage" />
          <div className="font-display font-semibold">
            Demonstration boundaries
          </div>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          STERILE OS is a synthetic research prototype, not a
          clinical decision-support device. Implant data and
          compatibility scenarios are illustrative. Staff
          notifications are synthetic. ConversationRelay browser test calls have been exercised with secure pairing, role checks and human-approved proposals. Public-number calls and live SMS delivery remain unvalidated.
        </p>
      </div>

      <div className="type-label border-t border-border pt-5 text-muted-foreground">
        STERILE OS / SYNTHETIC RESEARCH PROTOTYPE / 001
      </div>
    </div>
  );
}
