import { z } from "zod";
import constants from "../constants";

// Base schemas for nested objects
const DiscountConditionsSchema = z.object({
  minOrderValue: z.number().min(0).optional(),
  maxOrderValue: z.number().min(0).optional(),
  orderCount: z.number().min(1).optional(),
  categories: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/)).optional(),
  products: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/)).optional(),
  userRoles: z.array(z.enum(Object.values(constants.USERROLE) as [string, ...string[]])).optional(),
  newUsersOnly: z.boolean().optional(),
});

const DiscountLimitationsSchema = z.object({
  maxUsagePerUser: z.number().min(1).optional(),
  maxTotalUsage: z.number().min(1).optional(),
  currentUsage: z.number().min(0).optional(),
  maxDiscountAmount: z.number().min(0).optional(),
});

const DiscountValiditySchema = z.object({
  startDate: z.string().datetime().or(z.date()),
  endDate: z.string().datetime().or(z.date()).optional(),
  isActive: z.boolean().default(true),
});

// Base discount rule schema without refinements
const BaseDiscountRuleSchema = z.object({
  name: z.string().min(1).max(100).trim(),
  description: z.string().max(500).trim().optional(),
  type: z.enum(Object.values(constants.DISCOUNT_RULE_TYPE) as [string, ...string[]]),
  discountType: z.enum(Object.values(constants.DISCOUNT_TYPE) as [string, ...string[]]),
  discountValue: z.number().min(0),
  conditions: DiscountConditionsSchema.optional(),
  limitations: DiscountLimitationsSchema.optional(),
  validity: DiscountValiditySchema,
  priority: z.number().min(1).max(100).default(1),
});

// Main discount rule schema with refinements
const CreateDiscountRuleSchema = BaseDiscountRuleSchema.refine((data) => {
  // Validate percentage discounts
  if (data.discountType === constants.DISCOUNT_TYPE.PERCENTAGE && data.discountValue > 100) {
    return false;
  }
  return true;
}, {
  message: "Percentage discount cannot exceed 100%",
  path: ["discountValue"],
}).refine((data) => {
  // Validate date range
  if (data.validity.endDate) {
    const startDate = new Date(data.validity.startDate);
    const endDate = new Date(data.validity.endDate);
    return startDate < endDate;
  }
  return true;
}, {
  message: "End date must be after start date",
  path: ["validity", "endDate"],
}).refine((data) => {
  // Validate first N orders type requirements
  if (data.type === constants.DISCOUNT_RULE_TYPE.FIRST_N_ORDERS) {
    return data.conditions?.orderCount && data.conditions.orderCount > 0;
  }
  return true;
}, {
  message: "First N orders discount must specify order count",
  path: ["conditions", "orderCount"],
}).refine((data) => {
  // Validate minimum order value type requirements
  if (data.type === constants.DISCOUNT_RULE_TYPE.MINIMUM_ORDER_VALUE) {
    return data.conditions?.minOrderValue && data.conditions.minOrderValue > 0;
  }
  return true;
}, {
  message: "Minimum order value discount must specify minimum order value",
  path: ["conditions", "minOrderValue"],
}).refine((data) => {
  // Validate free delivery discount type
  if (data.discountType === constants.DISCOUNT_TYPE.FREE_DELIVERY) {
    return data.discountValue === 0;
  }
  return true;
}, {
  message: "Free delivery discount value must be 0",
  path: ["discountValue"],
});

const UpdateDiscountRuleSchema = BaseDiscountRuleSchema.partial().extend({
  _id: z.string().regex(/^[0-9a-fA-F]{24}$/).optional(),
}).refine((data) => {
  // Validate free delivery discount type if present
  if (data.discountType === constants.DISCOUNT_TYPE.FREE_DELIVERY && data.discountValue !== undefined) {
    return data.discountValue === 0;
  }
  return true;
}, {
  message: "Free delivery discount value must be 0",
  path: ["discountValue"],
});

// Query schemas
const GetDiscountRulesQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).optional().default("1"),
  limit: z.string().regex(/^\d+$/).transform(Number).optional().default("10"),
  type: z.enum(Object.values(constants.DISCOUNT_RULE_TYPE) as [string, ...string[]]).optional(),
  isActive: z.string().transform(val => val === "true").optional(),
  search: z.string().optional(),
});

const DiscountRuleParamsSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid discount rule ID"),
});

// Calculate discount schema
const CalculateDiscountSchema = z.object({
  userId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid user ID"),
  orderValue: z.number().min(0),
  categories: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/)).optional().default([]),
  products: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/)).optional().default([]),
});

// Apply discount schema
const ApplyDiscountSchema = z.object({
  orderId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid order ID"),
  discountRuleId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid discount rule ID"),
});

// Export all schemas
export const discountValidation = {
  createDiscountRule: {
    body: CreateDiscountRuleSchema,
  },
  updateDiscountRule: {
    body: UpdateDiscountRuleSchema,
    params: DiscountRuleParamsSchema,
  },
  getDiscountRule: {
    params: DiscountRuleParamsSchema,
  },
  getDiscountRules: {
    query: GetDiscountRulesQuerySchema,
  },
  deleteDiscountRule: {
    params: DiscountRuleParamsSchema,
  },
  calculateDiscount: {
    body: CalculateDiscountSchema,
  },
  applyDiscount: {
    body: ApplyDiscountSchema,
  },
};

export {
  CreateDiscountRuleSchema,
  UpdateDiscountRuleSchema,
  GetDiscountRulesQuerySchema,
  DiscountRuleParamsSchema,
  CalculateDiscountSchema,
  ApplyDiscountSchema,
};
