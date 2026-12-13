// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Configure `site` and `base` for your GitHub Pages project repository:
// Example: https://<username>.github.io/<repo-name>
const site = process.env.SITE_URL || 'https://example.github.io';
const base = process.env.BASE_PATH || '/';

// https://astro.build/config
export default defineConfig({
  site,
  base,
  vite: {
    plugins: [tailwindcss()],
  },
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Rozha One',
      cssVariable: '--font-astro-display',
      weights: [400],
      styles: ['normal'],
      subsets: ['devanagari', 'latin'],
      fallbacks: ['Tiro Devanagari Hindi', 'Georgia', 'serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Tiro Devanagari Hindi',
      cssVariable: '--font-astro-serif',
      weights: [400],
      styles: ['normal'],
      subsets: ['devanagari', 'latin'],
      fallbacks: ['Georgia', 'serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Mukta',
      cssVariable: '--font-astro-sans',
      weights: [400, 500, 600, 700],
      styles: ['normal'],
      subsets: ['devanagari', 'latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
  ],
});
