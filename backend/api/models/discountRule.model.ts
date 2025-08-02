import mongoose, { Model, Schema } from "mongoose";
import { IDiscountRule } from "../types/discount.types";
import constants from "../constants";

interface DiscountRuleModel extends Model<IDiscountRule> {
  getActiveRules(): Promise<IDiscountRule[]>;
  getRulesByType(type: string): Promise<IDiscountRule[]>;
  getApplicableRules(conditions: any): Promise<IDiscountRule[]>;
}

const discountRuleSchema = new Schema<IDiscountRule>(
  {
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
      enum: Object.values(constants.DISCOUNT_RULE_TYPE),
    },
    discountType: {
      type: String,
      required: true,
      enum: Object.values(constants.DISCOUNT_TYPE),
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
        type: Schema.Types.ObjectId,
        ref: constants.DB.CATEGORY,
      }],
      products: [{
        type: Schema.Types.ObjectId,
        ref: constants.DB.PRODUCT,
      }],
      userRoles: [{
        type: String,
        enum: Object.values(constants.USERROLE),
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
      type: Schema.Types.ObjectId,
      ref: constants.DB.USER,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for better query performance
discountRuleSchema.index({ "validity.isActive": 1, "validity.startDate": 1, "validity.endDate": 1 });
discountRuleSchema.index({ type: 1, "validity.isActive": 1 });
discountRuleSchema.index({ priority: -1 });

// Static methods
discountRuleSchema.statics.getActiveRules = function(): Promise<IDiscountRule[]> {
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

discountRuleSchema.statics.getRulesByType = function(type: string): Promise<IDiscountRule[]> {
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

discountRuleSchema.statics.getApplicableRules = function(conditions: any): Promise<IDiscountRule[]> {
  const now = new Date();
  return this.find({
    "validity.isActive": true,
    "validity.startDate": { $lte: now },
    $or: [
      { "validity.endDate": { $exists: false } },
      { "validity.endDate": null },
      { "validity.endDate": { $gte: now } }
    ]
  }).sort({ priority: -1 }).then((rules: IDiscountRule[]) => {
    return rules.filter((rule: IDiscountRule) => {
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
      if (rule.type === constants.DISCOUNT_RULE_TYPE.FIRST_N_ORDERS) {
        if (!rule.conditions.orderCount || conditions.userOrderCount >= rule.conditions.orderCount) {
          return false;
        }
      }

      return true;
    });
  });
};

// Pre-save validation
discountRuleSchema.pre('save', function(next) {
  // Validate percentage discounts
  if (this.discountType === constants.DISCOUNT_TYPE.PERCENTAGE) {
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

export const DiscountRule = mongoose.model<IDiscountRule, DiscountRuleModel>(
  constants.DB.DISCOUNT_RULE,
  discountRuleSchema
);
