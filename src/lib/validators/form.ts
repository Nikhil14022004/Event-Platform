import { z } from "zod";
import { FormField } from "@/types/event";

export const formFieldSchema = z.object({
  id: z.string().trim().min(1),
  label: z.string().trim().min(1, "Field label is required").max(120),
  name: z.string().trim().min(1).max(80),
  type: z.enum([
    "short_text",
    "long_text",
    "email",
    "phone",
    "number",
    "dropdown",
    "radio",
    "checkbox",
    "date",
    "file",
  ]),
  required: z.boolean(),
  placeholder: z.string().trim().max(200).optional(),
  options: z.array(z.string().trim().min(1)).optional(),
  validation: z
    .object({
      minLength: z.number().int().min(0).optional(),
      maxLength: z.number().int().min(1).optional(),
      min: z.number().optional(),
      max: z.number().optional(),
    })
    .optional(),
  order: z.number().int().min(0),
});

export const updateFormSchemaPayload = z.object({
  formSchema: z.array(formFieldSchema).min(1, "At least one form field is required"),
});

/**
 * Validates participant answers against the event's dynamic formSchema.
 * Used on both client and server (Module 8).
 */
export function validateFormAnswers(
  fields: FormField[],
  answers: Record<string, unknown>
): Record<string, string> {
  const errors: Record<string, string> = {};

  for (const field of fields) {
    const raw = answers[field.name];

    if (field.type === "checkbox") {
      const selected = Array.isArray(raw) ? raw : [];
      if (field.required && selected.length === 0) {
        errors[field.name] = `${field.label} is required.`;
      }
      continue;
    }

    const strVal = typeof raw === "string" ? raw.trim() : raw != null ? String(raw).trim() : "";

    if (field.required && !strVal) {
      errors[field.name] = `${field.label} is required.`;
      continue;
    }

    if (!strVal) continue;

    if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(strVal)) {
      errors[field.name] = "Please enter a valid email address.";
    }

    if (field.type === "phone" && !/^[+\d\s()-]{7,20}$/.test(strVal)) {
      errors[field.name] = "Please enter a valid phone number.";
    }

    if (field.type === "number") {
      const num = Number(strVal);
      if (Number.isNaN(num)) {
        errors[field.name] = `${field.label} must be a number.`;
      } else {
        if (field.validation?.min !== undefined && num < field.validation.min) {
          errors[field.name] = `${field.label} must be at least ${field.validation.min}.`;
        }
        if (field.validation?.max !== undefined && num > field.validation.max) {
          errors[field.name] = `${field.label} must be at most ${field.validation.max}.`;
        }
      }
    }

    if (field.type === "short_text" || field.type === "long_text") {
      if (
        field.validation?.minLength !== undefined &&
        strVal.length < field.validation.minLength
      ) {
        errors[field.name] =
          `${field.label} must be at least ${field.validation.minLength} characters.`;
      }
      if (
        field.validation?.maxLength !== undefined &&
        strVal.length > field.validation.maxLength
      ) {
        errors[field.name] =
          `${field.label} must be at most ${field.validation.maxLength} characters.`;
      }
    }
  }

  return errors;
}
