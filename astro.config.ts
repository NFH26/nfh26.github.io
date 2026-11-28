import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// The site is served from the apex domain, so no `base` is needed.
export default defineConfig({
  site: 'https://nfh.sa',
  integrations: [sitemap()],
  // Fonts are downloaded at build time and served from nfh.sa itself.
  // No visitor request ever goes to a third-party font host.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Old Standard TT',
      cssVariable: '--font-display',
      weights: [400],
      styles: ['normal', 'italic'],
      subsets: ['latin'],
      fallbacks: ['Georgia', 'serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Hanken Grotesk',
      cssVariable: '--font-body',
      weights: ['400 600'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
  ],
});
