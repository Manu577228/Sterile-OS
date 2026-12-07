export const fonts = {
  inter: {
    family: 'Inter',
    load: () => import('@fontsource/inter/latin-400.css'),
  },
  spaceGrotesk: {
    family: 'Space Grotesk',
    load: () => import('@fontsource/space-grotesk/latin-600.css'),
  },
  ibmPlexMono: {
    family: 'IBM Plex Mono',
    load: () => import('@fontsource/ibm-plex-mono/latin-400.css'),
  },
  geist: {
    family: 'Geist',
    load: () => import('@fontsource/geist/latin-400.css'),
  },
  geistMono: {
    family: 'Geist Mono',
    load: () => import('@fontsource/geist-mono/latin-400.css'),
  },
  manrope: {
    family: 'Manrope',
    load: () => import('@fontsource/manrope/latin-600.css'),
  },
  sora: {
    family: 'Sora',
    load: () => import('@fontsource/sora/latin-600.css'),
  },
  outfit: {
    family: 'Outfit',
    load: () => import('@fontsource/outfit/latin-400.css'),
  },
  urbanist: {
    family: 'Urbanist',
    load: () => import('@fontsource/urbanist/latin-600.css'),
  },
  dmSans: {
    family: 'DM Sans',
    load: () => import('@fontsource/dm-sans/latin-400.css'),
  },
  plusJakartaSans: {
    family: 'Plus Jakarta Sans',
    load: () => import('@fontsource/plus-jakarta-sans/latin-400.css'),
  },
  instrumentSans: {
    family: 'Instrument Sans',
    load: () => import('@fontsource/instrument-sans/latin-400.css'),
  },
  bebasNeue: {
    family: 'Bebas Neue',
    load: () => import('@fontsource/bebas-neue/latin-400.css'),
  },
  oswald: {
    family: 'Oswald',
    load: () => import('@fontsource/oswald/latin-500.css'),
  },
  barlowCondensed: {
    family: 'Barlow Condensed',
    load: () => import('@fontsource/barlow-condensed/latin-600.css'),
  },
  jetBrainsMono: {
    family: 'JetBrains Mono',
    load: () => import('@fontsource/jetbrains-mono/latin-400.css'),
  },
  robotoMono: {
    family: 'Roboto Mono',
    load: () => import('@fontsource/roboto-mono/latin-400.css'),
  },
  instrumentSerif: {
    family: 'Instrument Serif',
    load: () => import('@fontsource/instrument-serif/latin-400.css'),
  },
  playfairDisplay: {
    family: 'Playfair Display',
    load: () => import('@fontsource/playfair-display/latin-600.css'),
  },
  cormorantGaramond: {
    family: 'Cormorant Garamond',
    load: () => import('@fontsource/cormorant-garamond/latin-500.css'),
  },
} as const;

export type FontName = keyof typeof fonts;

const pendingFonts = new Map<FontName, Promise<void>>();

export function loadFont(name: FontName): Promise<void> {
  const existing = pendingFonts.get(name);

  if (existing) {
    return existing;
  }

  const request = fonts[name]
    .load()
    .then(() => undefined)
    .catch((error: unknown) => {
      pendingFonts.delete(name);
      throw error;
    });

  pendingFonts.set(name, request);

  return request;
}

export async function loadFonts(names: FontName[]): Promise<void> {
  await Promise.all(names.map(loadFont));
}
