import { z } from "zod";

const sectionItemSchema = z.object({
  title: z.string().trim().max(200).default(""),
  subtitle: z.string().trim().max(200).optional(),
  description: z.string().trim().max(1000).optional(),
  time: z.string().trim().max(100).optional(),
  imageUrl: z.string().trim().max(500).optional(),
});

const landingSectionSchema = z.object({
  id: z.string().trim().min(1),
  type: z.enum(["about", "schedule", "speakers", "sponsors", "venue", "faqs", "contact"]),
  title: z.string().trim().min(1, "Section title is required").max(120),
  enabled: z.boolean(),
  order: z.number().int().min(0),
  content: z.string().max(5000).default(""),
  items: z.array(sectionItemSchema).optional(),
});

export const landingPageConfigSchema = z.object({
  templateId: z.enum(["modern", "classic", "minimal"]),
  theme: z.object({
    primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Invalid hex color"),
    accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Invalid hex color"),
    backgroundColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Invalid hex color"),
    textColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Invalid hex color"),
    fontFamily: z.enum(["sans", "serif", "mono"]),
  }),
  hero: z.object({
    heading: z.string().trim().min(1, "Hero heading is required").max(200),
    subheading: z.string().trim().max(500).default(""),
    highlights: z.array(z.string().trim().max(80)).max(10),
  }),
  sections: z.array(landingSectionSchema),
});

export const updateLandingPagePayloadSchema = z.object({
  landingPageConfig: landingPageConfigSchema,
  bannerUrl: z
    .string()
    .trim()
    .nullable()
    .optional(),
});
