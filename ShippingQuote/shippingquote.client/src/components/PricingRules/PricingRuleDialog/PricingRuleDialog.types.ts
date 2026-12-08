import { z } from "zod";

export const pricingRuleSchema = z
  .object({
    deliveryServiceId: z
      .number()
      .int()
      .positive("Delivery service is required."),

    minWeightKg: z.number().min(0, "Minimum weight cannot be negative."),

    maxWeightKg: z.number().positive("Maximum weight must be greater than 0."),

    price: z.number().min(0, "Price cannot be negative."),

    freeFromOrderValue: z
      .number()
      .min(0, "Free shipping order value cannot be negative.")
      .nullable(),

    validFrom: z.string().min(1, "Valid from date is required."),

    validTo: z.string().nullable(),

    isActive: z.boolean(),
  })
  .refine((values) => values.maxWeightKg > values.minWeightKg, {
    message: "Maximum weight must be greater than minimum weight.",
    path: ["maxWeightKg"],
  })
  .refine(
    (values) =>
      values.validTo === null ||
      values.validTo === "" ||
      values.validTo >= values.validFrom,
    {
      message: "Valid to cannot be earlier than valid from.",
      path: ["validTo"],
    },
  );

export type PricingRuleFormValues = z.infer<typeof pricingRuleSchema>;
