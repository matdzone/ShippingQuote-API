import { z } from "zod";

export const carrierSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Carrier name is required.")
    .max(100, "Carrier name cannot exceed 100 characters."),

  code: z
    .string()
    .trim()
    .min(1, "Carrier code is required.")
    .max(20, "Carrier code cannot exceed 20 characters."),

  description: z
    .string()
    .trim()
    .max(500, "Description cannot exceed 500 characters."),

  isActive: z.boolean(),
});

export type CarrierFormValues = z.infer<typeof carrierSchema>;
