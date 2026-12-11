import { defineCollection, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// One file per post. The filename is the URL: /posts/<filename>.
// Not fields, computed in src/lib/posts.ts: word count, reading time, year grouping.
// Footnotes ([^1]) in the body become margin notes (src/lib/gloss-plugin.ts).
// Rambles (src/content/rambles, /ramble/<filename>) take the same fields: rougher writing,
// same page. They stay off the home page and out of the feed.
const schema = ({ image }: SchemaContext) =>
  z.object({
    title: z.string(),
    description: z.string(), // the italic line under the title; also the meta description
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    // One short handwritten line next to the post in lists, e.g. "start here if you're new".
    note: z.string().max(60).optional(),
    tags: z.array(z.string()).default([]),
    ogImage: image().optional(), // absent: site.defaultOgImage
    draft: z.boolean().default(false),
  });

const posts = defineCollection({
  loader: glob({ base: './src/content/posts', pattern: '**/*.{md,mdx}' }),
  schema,
});

const rambles = defineCollection({
  loader: glob({ base: './src/content/rambles', pattern: '**/*.{md,mdx}' }),
  schema,
});

export const collections = { posts, rambles };
