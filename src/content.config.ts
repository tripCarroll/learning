import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const checkQuestion = z
  .object({
    prompt: z.string(),
    choices: z.array(z.string()).min(2).max(5),
    answer: z.number().int().nonnegative(),
    why: z.string(),
  })
  .superRefine((question, ctx) => {
    if (question.answer >= question.choices.length) {
      ctx.addIssue({
        code: "custom",
        message: "answer index is outside choices",
        path: ["answer"],
      });
    }
  });

const courses = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/courses" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    level: z.string(),
    order: z.number().int().positive(),
  }),
});

const sourceLink = z.object({
  title: z.string(),
  url: z.url(),
  note: z.string(),
  thirdParty: z.boolean().optional(),
});

const lessons = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/lessons" }),
  schema: z.object({
    title: z.string(),
    course: z.string(),
    order: z.number().int().positive(),
    summary: z.string(),
    minutes: z.number().int().positive(),
    check: z.array(checkQuestion).min(2).max(5),
    sources: z.array(sourceLink).min(1),
  }),
});

const resources = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/resources" }),
  schema: z.object({
    course: z.string(),
    items: z
      .array(
        z.object({
          title: z.string(),
          kind: z.enum(["book", "article", "tool", "video"]),
          by: z.string().optional(),
          url: z.url(),
          note: z.string(),
        }),
      )
      .min(1),
  }),
});

export const collections = { courses, lessons, resources };
