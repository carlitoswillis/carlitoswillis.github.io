import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    domain: z.string(),
    status: z.string(),
    statusDetail: z.string(),
    live: z.boolean().default(false),
    stack: z.array(z.string()),
    demo: z.string().url().optional(),
    repo: z.string().url().optional(),
    video: z.string().optional(),
    poster: z.string().optional(),
    videoAlt: z.string().optional(),
    videoControls: z.boolean().default(false),
    videoCaption: z.string().optional(),
    /* one landscape screenshot shown full width before the gallery */
    still: z.object({ src: z.string(), alt: z.string(), width: z.number(), height: z.number() }).optional(),
    gallery: z
      .array(z.object({ src: z.string(), alt: z.string(), width: z.number(), height: z.number() }))
      .optional(),
    galleryCaption: z.string().optional(),
    summary: z.string(),
    /* what the rail says when there is no repo or demo to link */
    sourceNote: z.string().optional(),
  }),
});

export const collections = { projects };
