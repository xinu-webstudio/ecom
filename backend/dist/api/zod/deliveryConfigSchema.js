"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeliveryConfigZodSchema = void 0;
const zod_1 = require("zod");
// Define Zod schemas for each type
const flatRateSchema = zod_1.z.object({
    title: zod_1.z.string().optional(),
    description: zod_1.z.string().optional(),
    flatRate: zod_1.z.number().optional(),
    isActive: zod_1.z.boolean().default(false),
    type: zod_1.z.literal("flat").default("flat"),
});
const distanceRateSchema = zod_1.z.object({
    perKm: zod_1.z.number().optional(),
    fee: zod_1.z.number().optional(),
    type: zod_1.z.literal("distance").default("distance"),
});
const minimumThresholdSchema = zod_1.z.object({
    below: zod_1.z.number().optional(),
    charge: zod_1.z.number().optional(),
    isActive: zod_1.z.boolean().default(false),
});
const freeDeliveryThresholdSchema = zod_1.z.object({
    above: zod_1.z.number().optional(),
    charge: zod_1.z.number().optional(),
    isActive: zod_1.z.boolean().default(false),
});
const deliveryConfigSchema = zod_1.z.object({
    deliveryFee: zod_1.z.object({
        flat: zod_1.z.array(flatRateSchema).optional(),
        distance: zod_1.z.array(distanceRateSchema).optional(),
    }),
    minimumThreshold: zod_1.z.array(minimumThresholdSchema).optional(),
    freeDeliveryThreshold: zod_1.z.array(freeDeliveryThresholdSchema).optional(),
});
// Export the Zod schemas
exports.DeliveryConfigZodSchema = deliveryConfigSchema;
