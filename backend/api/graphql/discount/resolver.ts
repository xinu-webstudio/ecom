import { DiscountRule } from "../../models/discountRule.model";
import { OrderDiscount } from "../../models/orderDiscount.model";
import { DiscountCalculationService } from "../../services/discountCalculation.service";
import { AuthenticationError, ForbiddenError, UserInputError } from "apollo-server-express";

interface Context {
  user?: {
    _id: string;
    role: string;
  };
}

const discountResolvers = {
  Query: {
    getDiscountRules: async (
      _: any,
      { filter = {} }: { filter: any },
      context: Context
    ) => {

      try {
        const { page = 1, limit = 10, type, isActive, search } = filter;
        const offset = (page - 1) * limit;

        let query: any = {};
        
        if (type) query.type = type;
        if (isActive !== undefined) query["validity.isActive"] = isActive;
        if (search) {
          query.$or = [
            { name: { $regex: search, $options: "i" } },
            { description: { $regex: search, $options: "i" } },
          ];
        }

        const totalCount = await DiscountRule.countDocuments(query);
        const discountRules = await DiscountRule.find(query)
          .populate("createdBy", "name email")
          .sort({ priority: -1, createdAt: -1 })
          .skip(offset)
          .limit(limit);

        return {
          discountRules,
          totalCount,
          currentPage: page,
          totalPages: Math.ceil(totalCount / limit),
          hasMore: offset + discountRules.length < totalCount,
        };
      } catch (error: any) {
        throw new Error("Failed to fetch discount rules: " + error.message);
      }
    },

    getDiscountRule: async (
      _: any,
      { id }: { id: string },
      context: Context
    ) => {

      try {
        const discountRule = await DiscountRule.findById(id)
          .populate("createdBy", "name email")
          .populate("conditions.categories", "name")
          .populate("conditions.products", "name");

        if (!discountRule) {
          throw new UserInputError("Discount rule not found");
        }

        return discountRule;
      } catch (error: any) {
        throw new Error("Failed to fetch discount rule: " + error.message);
      }
    },

    calculateDiscount: async (
      _: any,
      { input }: { input: any },
      context: Context
    ) => {
      if (!context.user) {
        throw new AuthenticationError("Authentication required");
      }

      try {
        const { userId, orderValue, categories = [], products = [] } = input;

        const result = await DiscountCalculationService.calculateDiscounts(
          userId,
          orderValue,
          categories,
          products
        );

        return result;
      } catch (error: any) {
        throw new Error("Failed to calculate discount: " + error.message);
      }
    },

    getOrderDiscounts: async (
      _: any,
      { orderId }: { orderId: string }
    ) => {

      try {
        const summary = await DiscountCalculationService.getOrderDiscountSummary(orderId);
        return summary;
      } catch (error: any) {
        throw new Error("Failed to fetch order discounts: " + error.message);
      }
    },

    getDiscountStats: async (
      _: any,
      __: any,
      context: Context
    ) => {

      try {
        const totalRules = await DiscountRule.countDocuments();
        const activeRules = await DiscountRule.countDocuments({ "validity.isActive": true });
        const totalDiscountsApplied = await OrderDiscount.countDocuments();
        
        const totalDiscountAmount = await OrderDiscount.aggregate([
          {
            $group: {
              _id: null,
              totalAmount: { $sum: "$calculatedDiscount" },
            },
          },
        ]);

        return {
          totalRules,
          activeRules,
          inactiveRules: totalRules - activeRules,
          totalDiscountsApplied,
          totalDiscountAmount: totalDiscountAmount[0]?.totalAmount || 0,
        };
      } catch (error: any) {
        throw new Error("Failed to fetch discount statistics: " + error.message);
      }
    },
  },
};

export default discountResolvers;
