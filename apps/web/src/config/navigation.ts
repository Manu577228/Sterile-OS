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
        title: '3D anatomy',
        path: '/anatomy',
        icon: Box,
      },
      
    ],
  },
  {
    label: 'Clinical safety',
    items: [

      
    ],
  },
  {
    label: 'Team coordination',
    items: [
      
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

    ],
  },
  {
    label: 'Administration',
    items: [

      
      
    ],
  },
];

const allNavigationItems = navigation.flatMap((group) => group.items);

// Release navigation: expose only supported modules.
const releasePaths = new Set([
  '/',
  '/command-center',
  '/operating-room',
  '/voice-playground',
  '/implants',
  '/anatomy',
  '/dispatch',
  '/communications',
]);

export const navigationItems = allNavigationItems.filter(
  (item) => releasePaths.has(item.path),
);
