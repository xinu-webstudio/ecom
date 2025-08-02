"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiscountRule = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const constants_1 = __importDefault(require("../constants"));
const discountRuleSchema = new mongoose_1.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100,
    },
    description: {
        type: String,
        trim: true,
        maxlength: 500,
    },
    type: {
        type: String,
        required: true,
        enum: Object.values(constants_1.default.DISCOUNT_RULE_TYPE),
    },
    discountType: {
        type: String,
        required: true,
        enum: Object.values(constants_1.default.DISCOUNT_TYPE),
    },
    discountValue: {
        type: Number,
        required: true,
        min: 0,
    },
    conditions: {
        minOrderValue: {
            type: Number,
            min: 0,
        },
        maxOrderValue: {
            type: Number,
            min: 0,
        },
        orderCount: {
            type: Number,
            min: 1,
        },
        categories: [{
                type: mongoose_1.Schema.Types.ObjectId,
                ref: constants_1.default.DB.CATEGORY,
            }],
        products: [{
                type: mongoose_1.Schema.Types.ObjectId,
                ref: constants_1.default.DB.PRODUCT,
            }],
        userRoles: [{
                type: String,
                enum: Object.values(constants_1.default.USERROLE),
            }],
        newUsersOnly: {
            type: Boolean,
            default: false,
        },
    },
    limitations: {
        maxUsagePerUser: {
            type: Number,
            min: 1,
        },
        maxTotalUsage: {
            type: Number,
            min: 1,
        },
        currentUsage: {
            type: Number,
            default: 0,
            min: 0,
        },
        maxDiscountAmount: {
            type: Number,
            min: 0,
        },
    },
    validity: {
        startDate: {
            type: Date,
            required: true,
        },
        endDate: {
            type: Date,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    priority: {
        type: Number,
        default: 1,
        min: 1,
        max: 100,
    },
    createdBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: constants_1.default.DB.USER,
        required: true,
    },
}, {
    timestamps: true,
});
// Indexes for better query performance
discountRuleSchema.index({ "validity.isActive": 1, "validity.startDate": 1, "validity.endDate": 1 });
discountRuleSchema.index({ type: 1, "validity.isActive": 1 });
discountRuleSchema.index({ priority: -1 });
// Static methods
discountRuleSchema.statics.getActiveRules = function () {
    const now = new Date();
    return this.find({
        "validity.isActive": true,
        "validity.startDate": { $lte: now },
        $or: [
            { "validity.endDate": { $exists: false } },
            { "validity.endDate": null },
            { "validity.endDate": { $gte: now } }
        ]
    }).sort({ priority: -1 });
};
discountRuleSchema.statics.getRulesByType = function (type) {
    const now = new Date();
    return this.find({
        "validity.isActive": true,
        "validity.startDate": { $lte: now },
        $or: [
            { "validity.endDate": { $exists: false } },
            { "validity.endDate": null },
            { "validity.endDate": { $gte: now } }
        ],
        type: type
    }).sort({ priority: -1 });
};
discountRuleSchema.statics.getApplicableRules = function (conditions) {
    const now = new Date();
    return this.find({
        "validity.isActive": true,
        "validity.startDate": { $lte: now },
        $or: [
            { "validity.endDate": { $exists: false } },
            { "validity.endDate": null },
            { "validity.endDate": { $gte: now } }
        ]
    }).sort({ priority: -1 }).then((rules) => {
        return rules.filter((rule) => {
            // Check if rule has reached max total usage
            if (rule.limitations.maxTotalUsage &&
                (rule.limitations.currentUsage || 0) >= rule.limitations.maxTotalUsage) {
                return false;
            }
            // Check order value conditions
            if (rule.conditions.minOrderValue && conditions.orderValue < rule.conditions.minOrderValue) {
                return false;
            }
            if (rule.conditions.maxOrderValue && conditions.orderValue > rule.conditions.maxOrderValue) {
                return false;
            }
            // Check user role conditions
            if (rule.conditions.userRoles && rule.conditions.userRoles.length > 0) {
                if (!rule.conditions.userRoles.includes(conditions.userRole)) {
                    return false;
                }
            }
            // Check new users only condition
            if (rule.conditions.newUsersOnly && !conditions.isNewUser) {
                return false;
            }
            // Check first N orders condition
            if (rule.type === constants_1.default.DISCOUNT_RULE_TYPE.FIRST_N_ORDERS) {
                if (!rule.conditions.orderCount || conditions.userOrderCount >= rule.conditions.orderCount) {
                    return false;
                }
            }
            return true;
        });
    });
};
// Pre-save validation
discountRuleSchema.pre('save', function (next) {
    // Validate percentage discounts
    if (this.discountType === constants_1.default.DISCOUNT_TYPE.PERCENTAGE) {
        if (this.discountValue > 100) {
            return next(new Error('Percentage discount cannot exceed 100%'));
        }
    }
    // Validate date range
    if (this.validity.endDate && this.validity.startDate >= this.validity.endDate) {
        return next(new Error('End date must be after start date'));
    }
    next();
});
exports.DiscountRule = mongoose_1.default.model(constants_1.default.DB.DISCOUNT_RULE, discountRuleSchema);
