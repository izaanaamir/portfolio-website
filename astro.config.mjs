import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://izaanaamir.com',
  integrations: [sitemap()],
  build: { inlineStylesheets: 'auto' },
});
