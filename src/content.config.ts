import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const recipes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/recipes' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    time: z.number().int().positive(),
    serves: z.number().int().positive(),
    tags: z.array(z.string()),
  }),
});

export const collections = { recipes };
