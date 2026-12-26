import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

export const INDEXABLE = process.env.INDEXABLE !== 'false';
export const SITE_URL = 'https://jichangchoice.com';

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  trailingSlash: 'always',
  compressHTML: true,
  integrations: [mdx()],
  build: {
    format: 'directory',
  },
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
    },
  },
});
