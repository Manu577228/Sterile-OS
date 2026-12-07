import {
  LayoutDashboard,
  Activity,
  CalendarDays,
  Layers3,
  Box,
  ScanBarcode,
  ShieldCheck,
  ShieldAlert,
  HeartPulse,
  Users,
  Send,
  MessageSquare,
  AudioLines,
  Network,
  Terminal,
  ChartNoAxesCombined,
  ClipboardList,
  Settings,
  Palette,
  Database,
} from 'lucide-react';

export const navigation = [
  {
    label: 'Workspace',
    items: [
      {
        title: 'Overview',
        path: '/',
        icon: LayoutDashboard,
      },
      {
        title: 'Operating room',
        path: '/operating-room',
        icon: Box,
      },
      {
        title: 'Command center',
        path: '/command-center',
        icon: Activity,
      },
      {
        title: 'Procedures',
        path: '/procedures',
        icon: CalendarDays,
      },
    ],
  },
  {
    label: 'Implant intelligence',
    items: [
      {
        title: 'Implant ledger',
        path: '/implants',
        icon: Layers3,
      },
      {
        title: 'Implant catalog',
        path: '/catalog',
        icon: Database,
      },
      {
        title: '3D anatomy',
        path: '/anatomy',
        icon: Box,
      },
      {
        title: 'UDI scanner',
        path: '/scanner',
        icon: ScanBarcode,
      },
    ],
  },
  {
    label: 'Clinical safety',
    items: [
      {
        title: 'Patient context',
        path: '/patients',
        icon: HeartPulse,
      },
      {
        title: 'Safety center',
        path: '/safety',
        icon: ShieldCheck,
      },
      {
        title: 'Clinical reviews',
        path: '/reviews',
        icon: ShieldAlert,
      },
    ],
  },
  {
    label: 'Team coordination',
    items: [
      {
        title: 'Staff directory',
        path: '/staff',
        icon: Users,
      },
      {
        title: 'Team dispatch',
        path: '/dispatch',
        icon: Send,
      },
      {
        title: 'Communications',
        path: '/communications',
        icon: MessageSquare,
      },
    ],
  },
  {
    label: 'AI intelligence',
    items: [
      {
        title: 'Voice playground',
        path: '/voice-playground',
        icon: AudioLines,
      },
      {
        title: 'Conversation inspector',
        path: '/conversations',
        icon: Terminal,
      },
      {
        title: 'System architecture',
        path: '/architecture',
        icon: Network,
      },
    ],
  },
  {
    label: 'Administration',
    items: [
      {
        title: 'Analytics',
        path: '/analytics',
        icon: ChartNoAxesCombined,
      },
      {
        title: 'Audit trail',
        path: '/audit',
        icon: ClipboardList,
      },
      {
        title: 'Design system',
        path: '/design-system',
        icon: Palette,
      },
      {
        title: 'Settings',
        path: '/settings',
        icon: Settings,
      },
    ],
  },
];

export const navigationItems = navigation.flatMap((group) => group.items);
