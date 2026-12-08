import { z } from "zod";
import { prisma } from "@/lib/prisma";

export const createEventSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Event name must be at least 3 characters")
    .max(150, "Event name must be under 150 characters"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(5000, "Description must be under 5000 characters"),
  category: z.string().trim().min(2, "Category is required").max(80),
  date: z.string().refine((val) => !Number.isNaN(Date.parse(val)), "Valid event date is required"),
  startTime: z.string().trim().min(1, "Start time is required"),
  endTime: z.string().trim().min(1, "End time is required"),
  mode: z.enum(["ONLINE", "OFFLINE", "HYBRID"]),
  venue: z
    .string()
    .trim()
    .max(300)
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v : null)),
  organizerDetails: z
    .string()
    .trim()
    .max(500)
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v : null)),
  contactEmail: z
    .string()
    .trim()
    .email("Please enter a valid contact email")
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v : null)),
  contactPhone: z
    .string()
    .trim()
    .max(30)
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v : null)),
  bannerUrl: z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v : null)),
  logoUrl: z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v : null)),
  galleryUrls: z.array(z.string().trim()).optional(),
  promoVideoUrl: z
    .string()
    .trim()
    .url("Please enter a valid video URL")
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v : null)),
});

export const updateEventSchema = createEventSchema.partial();

export function slugify(text: string): string {
  const base = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return base || "event";
}

export async function generateUniqueSlug(name: string): Promise<string> {
  const base = slugify(name);
  let candidate = base;
  let counter = 1;

  while (true) {
    const existing = await prisma.event.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing) return candidate;
    counter += 1;
    candidate = `${base}-${counter}`;
  }
}
