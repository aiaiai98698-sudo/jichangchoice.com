import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const flagships = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/flagships' }),
  schema: z.object({}).passthrough(),
});

export const collections = { flagships };
