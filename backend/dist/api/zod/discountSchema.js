"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApplyDiscountSchema = exports.CalculateDiscountSchema = exports.DiscountRuleParamsSchema = exports.GetDiscountRulesQuerySchema = exports.UpdateDiscountRuleSchema = exports.CreateDiscountRuleSchema = exports.discountValidation = void 0;
const zod_1 = require("zod");
const constants_1 = __importDefault(require("../constants"));
// Base schemas for nested objects
const DiscountConditionsSchema = zod_1.z.object({
    minOrderValue: zod_1.z.number().min(0).optional(),
    maxOrderValue: zod_1.z.number().min(0).optional(),
    orderCount: zod_1.z.number().min(1).optional(),
    categories: zod_1.z.array(zod_1.z.string().regex(/^[0-9a-fA-F]{24}$/)).optional(),
    products: zod_1.z.array(zod_1.z.string().regex(/^[0-9a-fA-F]{24}$/)).optional(),
    userRoles: zod_1.z.array(zod_1.z.enum(Object.values(constants_1.default.USERROLE))).optional(),
    newUsersOnly: zod_1.z.boolean().optional(),
});
const DiscountLimitationsSchema = zod_1.z.object({
    maxUsagePerUser: zod_1.z.number().min(1).optional(),
    maxTotalUsage: zod_1.z.number().min(1).optional(),
    currentUsage: zod_1.z.number().min(0).optional(),
    maxDiscountAmount: zod_1.z.number().min(0).optional(),
});
const DiscountValiditySchema = zod_1.z.object({
    startDate: zod_1.z.string().datetime().or(zod_1.z.date()),
    endDate: zod_1.z.string().datetime().or(zod_1.z.date()).optional(),
    isActive: zod_1.z.boolean().default(true),
});
// Base discount rule schema without refinements
const BaseDiscountRuleSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).max(100).trim(),
    description: zod_1.z.string().max(500).trim().optional(),
    type: zod_1.z.enum(Object.values(constants_1.default.DISCOUNT_RULE_TYPE)),
    discountType: zod_1.z.enum(Object.values(constants_1.default.DISCOUNT_TYPE)),
    discountValue: zod_1.z.number().min(0),
    conditions: DiscountConditionsSchema.optional(),
    limitations: DiscountLimitationsSchema.optional(),
    validity: DiscountValiditySchema,
    priority: zod_1.z.number().min(1).max(100).default(1),
});
// Main discount rule schema with refinements
const CreateDiscountRuleSchema = BaseDiscountRuleSchema.refine((data) => {
    // Validate percentage discounts
    if (data.discountType === constants_1.default.DISCOUNT_TYPE.PERCENTAGE && data.discountValue > 100) {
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
    var _a;
    // Validate first N orders type requirements
    if (data.type === constants_1.default.DISCOUNT_RULE_TYPE.FIRST_N_ORDERS) {
        return ((_a = data.conditions) === null || _a === void 0 ? void 0 : _a.orderCount) && data.conditions.orderCount > 0;
    }
    return true;
}, {
    message: "First N orders discount must specify order count",
    path: ["conditions", "orderCount"],
}).refine((data) => {
    var _a;
    // Validate minimum order value type requirements
    if (data.type === constants_1.default.DISCOUNT_RULE_TYPE.MINIMUM_ORDER_VALUE) {
        return ((_a = data.conditions) === null || _a === void 0 ? void 0 : _a.minOrderValue) && data.conditions.minOrderValue > 0;
    }
    return true;
}, {
    message: "Minimum order value discount must specify minimum order value",
    path: ["conditions", "minOrderValue"],
}).refine((data) => {
    // Validate free delivery discount type
    if (data.discountType === constants_1.default.DISCOUNT_TYPE.FREE_DELIVERY) {
        return data.discountValue === 0;
    }
    return true;
}, {
    message: "Free delivery discount value must be 0",
    path: ["discountValue"],
});
exports.CreateDiscountRuleSchema = CreateDiscountRuleSchema;
const UpdateDiscountRuleSchema = BaseDiscountRuleSchema.partial().extend({
    _id: zod_1.z.string().regex(/^[0-9a-fA-F]{24}$/).optional(),
}).refine((data) => {
    // Validate free delivery discount type if present
    if (data.discountType === constants_1.default.DISCOUNT_TYPE.FREE_DELIVERY && data.discountValue !== undefined) {
        return data.discountValue === 0;
    }
    return true;
}, {
    message: "Free delivery discount value must be 0",
    path: ["discountValue"],
});
exports.UpdateDiscountRuleSchema = UpdateDiscountRuleSchema;
// Query schemas
const GetDiscountRulesQuerySchema = zod_1.z.object({
    page: zod_1.z.string().regex(/^\d+$/).transform(Number).optional().default("1"),
    limit: zod_1.z.string().regex(/^\d+$/).transform(Number).optional().default("10"),
    type: zod_1.z.enum(Object.values(constants_1.default.DISCOUNT_RULE_TYPE)).optional(),
    isActive: zod_1.z.string().transform(val => val === "true").optional(),
    search: zod_1.z.string().optional(),
});
exports.GetDiscountRulesQuerySchema = GetDiscountRulesQuerySchema;
const DiscountRuleParamsSchema = zod_1.z.object({
    id: zod_1.z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid discount rule ID"),
});
exports.DiscountRuleParamsSchema = DiscountRuleParamsSchema;
// Calculate discount schema
const CalculateDiscountSchema = zod_1.z.object({
    userId: zod_1.z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid user ID"),
    orderValue: zod_1.z.number().min(0),
    categories: zod_1.z.array(zod_1.z.string().regex(/^[0-9a-fA-F]{24}$/)).optional().default([]),
    products: zod_1.z.array(zod_1.z.string().regex(/^[0-9a-fA-F]{24}$/)).optional().default([]),
});
exports.CalculateDiscountSchema = CalculateDiscountSchema;
// Apply discount schema
const ApplyDiscountSchema = zod_1.z.object({
    orderId: zod_1.z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid order ID"),
    discountRuleId: zod_1.z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid discount rule ID"),
});
exports.ApplyDiscountSchema = ApplyDiscountSchema;
// Export all schemas
exports.discountValidation = {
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
