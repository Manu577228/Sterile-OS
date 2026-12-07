export const NOVA = {
  name: 'Nova',
  title: "Manu's Assistant",
  subtitle: 'STERILE INTELLIGENCE',
  portrait: '/nova/nova.webp',
  voiceProvider: 'maya',
  intelligenceProvider: 'groq',
  accent: 'Indian English',
  colors: {
    purple: '#A855F7',
    pink: '#EC4899',
    orange: '#F97316',
    ink: '#111111',
  },
} as const;

export type NovaState =
  | 'idle'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'clarifying'
  | 'warning'
  | 'success'
  | 'interrupted';
