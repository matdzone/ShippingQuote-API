import { z } from "zod";

export const deliveryServiceSchema = z
  .object({
    carrierId: z
      .number()
      .int()
      .positive("Carrier is required."),

    name: z
      .string()
      .trim()
      .min(1, "Service name is required.")
      .max(100, "Service name cannot exceed 100 characters."),

    type: z.enum([
      "ParcelLocker",
      "Courier",
      "PickupPoint",
    ]),

    maxWeightKg: z
      .number()
      .positive("Maximum weight must be greater than 0."),

    maxLengthCm: z
      .number()
      .positive("Maximum length must be greater than 0."),

    maxWidthCm: z
      .number()
      .positive("Maximum width must be greater than 0."),

    maxHeightCm: z
      .number()
      .positive("Maximum height must be greater than 0."),

    minDeliveryDays: z
      .number()
      .int()
      .min(1, "Minimum delivery days must be at least 1."),

    maxDeliveryDays: z
      .number()
      .int()
      .min(1, "Maximum delivery days must be at least 1."),

    isActive: z.boolean(),
  })
  .refine(
    (values) =>
      values.maxDeliveryDays >= values.minDeliveryDays,
    {
      message:
        "Maximum delivery days must be greater than or equal to minimum delivery days.",
      path: ["maxDeliveryDays"],
    },
  );

export type DeliveryServiceFormValues =
  z.infer<typeof deliveryServiceSchema>;