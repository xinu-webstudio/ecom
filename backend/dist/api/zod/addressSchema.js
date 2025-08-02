"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addressValidation = void 0;
const zod_1 = require("zod");
exports.addressValidation = {
    body: zod_1.z.object({
        streetAddress: zod_1.z.string().min(1, "Street address is required"),
        landmark: zod_1.z.string().optional(), // Optional if it's not mandatory
        city: zod_1.z.string().min(1, "City is required"),
        state: zod_1.z.string().min(1, "State is required"),
        phone: zod_1.z.string().regex(/^[0-9]{10,15}$/, "Phone number must be between 10 to 15 digits"),
        postalCode: zod_1.z.string().min(1, "Postal code is required"),
        country: zod_1.z.string().min(1, "Country is required"),
        isDefault: zod_1.z.boolean().default(false),
        addressType: zod_1.z.string().min(1, "Address type is required") // Could be "home", "work", etc.
    }),
    // Schema for ID parameter validation
    params: zod_1.z.object({
        id: zod_1.z.string().min(1, "Address ID is required")
    }),
    // Schema for query parameters (if needed)
    query: zod_1.z.object({}).optional(),
};
