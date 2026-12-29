import { defineCollection, z } from "astro:content"
import { glob } from "astro/loaders"

const careerCollection = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/career" }),
  schema: z.object({
    date: z.string(),
    endDate: z.string().optional(),
    title: z.string(),
    url: z.string().optional(),
    image: z.string().optional(),
    color: z.string().optional(),
  }),
})

const notesCollection = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/notes" }),
  schema: z.object({
    date: z.string(),
    title: z.string(),
  }),
})

export const collections = {
  career: careerCollection,
  notes: notesCollection,
}
