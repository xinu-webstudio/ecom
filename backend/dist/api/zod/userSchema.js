"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userValidation = exports.baseUserSchema = void 0;
const zod_1 = require("zod");
const vehicleSchema = zod_1.z.object({
    type: zod_1.z.string().optional(),
    number: zod_1.z.string().optional(),
    model: zod_1.z.string().optional(),
});
const addressSchema = zod_1.z.object({
    streetAddress: zod_1.z.string(),
    city: zod_1.z.string(),
    state: zod_1.z.string(),
    postalCode: zod_1.z.string(),
    isDefault: zod_1.z.boolean().default(false),
    addressType: zod_1.z.enum(["shipping", "billing", "both"]),
});
exports.baseUserSchema = zod_1.z.object({
    name: zod_1.z.string(),
    email: zod_1.z.string().email(),
    isNewDriver: zod_1.z.string().optional(),
    dob: zod_1.z.string(),
    gender: zod_1.z.string(),
    password: zod_1.z.string().min(6),
    phone: zod_1.z.string(),
    license: zod_1.z.array(zod_1.z.string()).optional(),
    licenseNumber: zod_1.z.string().optional(),
    citizenship: zod_1.z.array(zod_1.z.string()).optional(),
    vehicle: vehicleSchema.optional(),
    joinDate: zod_1.z.date().default(() => new Date()),
    image: zod_1.z.string().optional(),
    isActive: zod_1.z.boolean().default(true),
    referralCode: zod_1.z.string().optional(),
    role: zod_1.z
        .enum(["superadmin", "admin", "customer", "driver"])
        .default("customer"),
    lastLogin: zod_1.z.date().optional(),
    isVerified: zod_1.z.boolean().default(true),
    resetPasswordToken: zod_1.z.string().optional(),
    resetPasswordTokenExpiresAt: zod_1.z.date().optional(),
    isResetEmailVerified: zod_1.z.boolean().default(false),
    verificationToken: zod_1.z.string().optional(),
    verificationTokenExpiresAt: zod_1.z.date().optional(),
    address: zod_1.z.string(),
    addresses: zod_1.z.array(addressSchema),
    orders: zod_1.z.array(zod_1.z.string()),
    billBook: zod_1.z.string().optional(),
    reviews: zod_1.z.array(zod_1.z.string()).optional(),
    collectedCoupon: zod_1.z.string().optional(),
    usedCoupon: zod_1.z.string().optional(),
    loyaltyPoints: zod_1.z.number().optional(),
    referredBy: zod_1.z
        .string()
        .regex(/^[a-f\d]{24}$/i)
        .optional(),
    referredUsers: zod_1.z.array(zod_1.z.string()),
});
exports.userValidation = {
    signup: zod_1.z.object({
        name: zod_1.z.string(),
        email: zod_1.z.string().email(),
        dob: zod_1.z.string().optional(),
        gender: zod_1.z.string(),
        password: zod_1.z.string().min(6),
        phone: zod_1.z.string().optional(),
        license: (zod_1.z.string()).optional(),
        licenseNumber: zod_1.z.string().optional(),
        citizenship: zod_1.z.array(zod_1.z.string()).optional(),
        vehicle: vehicleSchema.optional(),
        joinDate: zod_1.z.string().optional(),
        image: zod_1.z.string().optional(),
        isActive: zod_1.z.boolean().default(true).optional(),
        FCMToken: zod_1.z.string().optional(),
        role: zod_1.z
            .enum(["admin", "customer", "driver"])
            .default("customer").optional(),
        isVerified: zod_1.z.boolean().default(false).optional(),
        isNewDriver: zod_1.z.any().optional(),
        billBook: zod_1.z.string().optional(),
        address: zod_1.z.string(),
        addresses: zod_1.z.array(addressSchema).optional(),
        orders: zod_1.z.array(zod_1.z.string()).optional(),
        reviews: zod_1.z.array(zod_1.z.string()).optional(),
        referralCode: zod_1.z.string().optional(),
        collectedCoupon: zod_1.z.string().optional(),
    }),
    updateProfile: zod_1.z.object({
        name: zod_1.z
            .string()
            .min(2, "Name must be at least 2 characters")
            .max(50, "Name cannot exceed 50 characters")
            .optional(),
        gender: zod_1.z.string().optional(),
        dob: zod_1.z
            .string()
            .transform((str) => new Date(str))
            .refine((date) => !isNaN(date.getTime()), {
            message: "Invalid date format",
        })
            .optional(),
        phone: zod_1.z
            .string()
            .regex(/^\d{10}$/, "Phone number must be exactly 10 digits")
            .transform((val) => Number(val))
            .optional(),
        address: zod_1.z
            .string()
            .min(5, "Address must be at least 5 characters")
            .max(200, "Address cannot exceed 200 characters")
            .optional(),
        license: zod_1.z.array(zod_1.z.string()).optional(),
        licenseNumber: zod_1.z.string().optional(),
        citizenship: zod_1.z.array(zod_1.z.string()).optional(),
        vehicle: vehicleSchema.optional(),
        image: zod_1.z.string().optional(),
        referralCode: zod_1.z.string().optional(),
        addresses: zod_1.z.array(addressSchema).optional(),
        orders: zod_1.z.array(zod_1.z.string()).optional(),
        reviews: zod_1.z.array(zod_1.z.string()).optional(),
        collectedCoupon: zod_1.z.string().optional(),
        usedCoupon: zod_1.z.string().optional(),
        loyaltyPoints: zod_1.z.number().optional(),
    }),
    // Password reset request validation
    passwordResetRequest: zod_1.z.object({
        email: zod_1.z.string().email("Invalid email format"),
    }),
    // Verify reset email validation
    verifyResetEmail: zod_1.z.object({
        verificationToken: zod_1.z.string().min(1, "Verification token is required"),
    }),
    // Password reset validation
    passwordReset: {
        params: zod_1.z.object({
            token: zod_1.z.string().min(1, "Reset token is required"),
        }),
        body: zod_1.z.object({
            newPassword: zod_1.z
                .string()
                .min(8, "Password must be at least 8 characters")
                .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, "Password must contain at least one uppercase letter, one lowercase letter, and one number"),
        }),
    },
    // Email verification validation
    verifyEmail: zod_1.z.object({
        verificationToken: zod_1.z.string().min(1, "Verification token is required"),
    }),
    // Admin user update validation
    adminUpdateUser: zod_1.z.object({
        name: zod_1.z.string().min(2).max(50).optional(),
        gender: zod_1.z.string().optional(),
        dob: zod_1.z.date().optional(),
        email: zod_1.z.string().email().optional(),
        phone: zod_1.z.number().optional(),
        isActive: zod_1.z.boolean().optional(),
        role: zod_1.z.string().optional(),
        isVerified: zod_1.z.boolean().optional(),
        cashCollected: zod_1.z.number().int("Cash collected must be an integer").min(0, "Cash collected cannot be negative").optional(),
        cashHandover: zod_1.z.number().int("Cash handover must be an integer").min(0, "Cash handover cannot be negative").optional(),
    }),
    getUserAddresses: zod_1.z.object({
        params: zod_1.z.object({
            userId: zod_1.z
                .string()
                .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ObjectId")
                .optional(),
        }),
        query: zod_1.z
            .object({
            limit: zod_1.z.string().regex(/^\d+$/).transform(Number).optional(),
            page: zod_1.z.string().regex(/^\d+$/).transform(Number).optional(),
        })
            .optional(),
    }),
};
