import { z } from "zod";
export const brandFields = z.object({
  name: z.string().trim().min(1).max(100), contactName: z.string().trim().min(1).max(100),
  contactEmail: z.email(), description: z.string().max(1000).optional(),
  contactPhone: z.string().regex(/^\+[1-9]\d{7,14}$/).optional(),
  websiteUrl: z.url().refine(value => /^https?:\/\//.test(value), "Use an http or https URL.").optional(),
});
export function applicationValues(form: FormData) {
  return Object.fromEntries(["name", "contactName", "contactEmail", "description", "contactPhone", "websiteUrl"].flatMap(key => {
    const value = form.get(key); return typeof value === "string" && value.trim() ? [[key, value.trim()]] : [];
  }));
}
