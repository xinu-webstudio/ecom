import { z } from "zod";

const vehicleSchema = z.object({
  type: z.string().optional(),
  number: z.string().optional(),
  model: z.string().optional(),
});

const addressSchema = z.object({
  streetAddress: z.string(),
  city: z.string(),
  state: z.string(),
  postalCode: z.string(),
  isDefault: z.boolean().default(false),
  addressType: z.enum(["shipping", "billing", "both"]),
});

export const baseUserSchema = z.object({
  name: z.string(),
  email: z.string().email(),
  isNewDriver:z.string().optional(),
  dob: z.string(),
  gender: z.string(),
  password: z.string().min(6),
  phone: z.string(),
  license: z.array(z.string()).optional(),
  licenseNumber: z.string().optional(),
  citizenship: z.array(z.string()).optional(),
  vehicle: vehicleSchema.optional(),
  joinDate: z.date().default(() => new Date()),
  image: z.string().optional(),
  isActive: z.boolean().default(true),
  referralCode: z.string().optional(),
  role: z
    .enum(["superadmin", "admin", "customer", "driver"])
    .default("customer"),
  lastLogin: z.date().optional(),
  isVerified: z.boolean().default(true),
  resetPasswordToken: z.string().optional(),
  resetPasswordTokenExpiresAt: z.date().optional(),
  isResetEmailVerified: z.boolean().default(false),
  verificationToken: z.string().optional(),
  verificationTokenExpiresAt: z.date().optional(),
  address: z.string(),
  addresses: z.array(addressSchema),
  orders: z.array(z.string()),
  billBook: z.string().optional(),
  reviews: z.array(z.string()).optional(),
  collectedCoupon: z.string().optional(),
  usedCoupon: z.string().optional(),
  loyaltyPoints: z.number().optional(),
  referredBy: z
    .string()
    .regex(/^[a-f\d]{24}$/i)
    .optional(),
  referredUsers: z.array(z.string()),
});

export const userValidation = {
  signup: z.object({
    name: z.string(),
    email: z.string().email(),
    dob: z.string().optional(),
    gender: z.string(),
    password: z.string().min(6),
    phone: z.string().optional(),
    license:(z.string()).optional(),
    licenseNumber: z.string().optional(),
    citizenship: z.array(z.string()).optional(),
    vehicle: vehicleSchema.optional(),
    joinDate: z.string().optional(),
    image: z.string().optional(),
    isActive: z.boolean().default(true).optional(),
    FCMToken:z.string().optional(),
    role: z
        .enum(["admin", "customer", "driver"])
        .default("customer").optional(),
    isVerified: z.boolean().default(false).optional(),
    isNewDriver: z.any().optional(),
    billBook: z.string().optional(),
    address: z.string(),
    addresses: z.array(addressSchema).optional(),
    orders: z.array(z.string()).optional(),
    reviews: z.array(z.string()).optional(),
    referralCode:z.string().optional(),
    collectedCoupon: z.string().optional(),
  }),

  updateProfile: z.object({
    name: z
      .string()
      .min(2, "Name must be at least 2 characters")
      .max(50, "Name cannot exceed 50 characters")
      .optional(),
    gender: z.string().optional(),
    dob: z
      .string()
      .transform((str) => new Date(str))
      .refine((date) => !isNaN(date.getTime()), {
        message: "Invalid date format",
      })
      .optional(),
    phone: z
      .string()
      .regex(/^\d{10}$/, "Phone number must be exactly 10 digits")
      .transform((val) => Number(val))
      .optional(),
    address: z
      .string()
      .min(5, "Address must be at least 5 characters")
      .max(200, "Address cannot exceed 200 characters")
      .optional(),
    
    license: z.array(z.string()).optional(),
  licenseNumber: z.string().optional(),
  citizenship: z.array(z.string()).optional(),
  vehicle: vehicleSchema.optional(),
  image: z.string().optional(),
  referralCode: z.string().optional(),
  addresses: z.array(addressSchema).optional(),
  orders: z.array(z.string()).optional(),
  reviews: z.array(z.string()).optional(),
  collectedCoupon: z.string().optional(),
  usedCoupon: z.string().optional(),
  loyaltyPoints: z.number().optional(),
  }),

  // Password reset request validation
  passwordResetRequest: z.object({
    email: z.string().email("Invalid email format"),
  }),

  // Verify reset email validation
  verifyResetEmail: z.object({
    verificationToken: z.string().min(1, "Verification token is required"),
  }),

  // Password reset validation
  passwordReset: {
    params: z.object({
      token: z.string().min(1, "Reset token is required"),
    }),
    body: z.object({
      newPassword: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .regex(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
          "Password must contain at least one uppercase letter, one lowercase letter, and one number",
        ),
    }),
  },

  // Email verification validation
  verifyEmail: z.object({
    verificationToken: z.string().min(1, "Verification token is required"),
  }),

  // Admin user update validation
  adminUpdateUser: z.object({
    name: z.string().min(2).max(50).optional(),
    gender: z.string().optional(),
    dob: z.date().optional(),
    email: z.string().email().optional(),
    phone: z.number().optional(),
    isActive: z.boolean().optional(),
    role: z.string().optional(),
    isVerified: z.boolean().optional(),
    cashCollected: z.number().int("Cash collected must be an integer").min(0, "Cash collected cannot be negative").optional(),
    cashHandover: z.number().int("Cash handover must be an integer").min(0, "Cash handover cannot be negative").optional(),
  }),

  getUserAddresses: z.object({
    params: z.object({
      userId: z
        .string()
        .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ObjectId")
        .optional(),
    }),
    query: z
      .object({
        limit: z.string().regex(/^\d+$/).transform(Number).optional(),
        page: z.string().regex(/^\d+$/).transform(Number).optional(),
      })
      .optional(),
  }),
};

export type UserSchema = z.infer<typeof baseUserSchema>;
export type SignupInput = z.infer<typeof userValidation.signup>;
export type PasswordResetParams = z.infer<
  typeof userValidation.passwordReset.params
>;
export type PasswordResetBody = z.infer<
  typeof userValidation.passwordReset.body
>;
export type UpdateProfileInput = z.infer<typeof userValidation.updateProfile>;
export type VerifyEmailInput = z.infer<typeof userValidation.verifyEmail>;
export type VerifyResetEmailInput = z.infer<
  typeof userValidation.verifyResetEmail
>;
export type AdminUpdateUserInput = z.infer<
  typeof userValidation.adminUpdateUser
>;
export type GetUserAddresses = z.infer<typeof userValidation.getUserAddresses>;
