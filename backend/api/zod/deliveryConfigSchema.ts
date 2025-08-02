import { z } from "zod";

// Define Zod schemas for each type
const flatRateSchema = z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    flatRate: z.number().optional(),
    isActive: z.boolean().default(false),
    type: z.literal("flat").default("flat"),
});

const distanceRateSchema = z.object({
    perKm: z.number().optional(),
    fee: z.number().optional(),
    type: z.literal("distance").default("distance"),
});

const minimumThresholdSchema = z.object({
    below: z.number().optional(),
    charge: z.number().optional(),
    isActive: z.boolean().default(false),
});

const freeDeliveryThresholdSchema = z.object({
    above: z.number().optional(),
    charge: z.number().optional(),
    isActive: z.boolean().default(false),
});

const deliveryConfigSchema = z.object({
    deliveryFee: z.object({
        flat: z.array(flatRateSchema).optional(),
        distance: z.array(distanceRateSchema).optional(),
    }),
    minimumThreshold: z.array(minimumThresholdSchema).optional(),
    freeDeliveryThreshold: z.array(freeDeliveryThresholdSchema).optional(),
});

// Export the Zod schemas
export const DeliveryConfigZodSchema = deliveryConfigSchema;