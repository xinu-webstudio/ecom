import { LoyaltyPointCalculationService } from "../../services/loyaltyPointCalculation.service";
import { LoyaltyPointUsageService } from "../../services/loyaltyPointUsage.service";
import { PointTransactionType } from "../../models/pointTransaction.model";
import mongoose from "mongoose";

interface PointHistoryInput {
  userId: string;
  limit?: number;
  offset?: number;
  transactionType?: PointTransactionType;
  startDate?: string;
  endDate?: string;
}

const pointTransactionResolvers = {
  Query: {
    getUserPointHistory: async (
      _: any,
      { input }: { input: PointHistoryInput }
    ) => {
      try {
        const { userId } = input;

        // Validate user ID is provided
        if (!userId) {
          throw new Error("User ID is required");
        }

        // Validate userId
        if (!mongoose.Types.ObjectId.isValid(userId)) {
          throw new Error("Invalid user ID");
        }

        const options: any = {
          limit: input.limit || 50,
          offset: input.offset || 0
        };

        if (input.transactionType) {
          options.transactionType = input.transactionType;
        }

        if (input.startDate) {
          options.startDate = new Date(input.startDate);
        }

        if (input.endDate) {
          options.endDate = new Date(input.endDate);
        }

        const history = await LoyaltyPointCalculationService.getUserPointHistory(userId, options);

        return {
          transactions: history.map((transaction: any) => ({
            ...transaction,
            _id: transaction._id.toString(),
            user: transaction.user,
            metadata: transaction.metadata ? JSON.stringify(transaction.metadata) : null,
            createdAt: transaction.createdAt.toISOString(),
            updatedAt: transaction.updatedAt.toISOString()
          })),
          pagination: {
            limit: options.limit,
            offset: options.offset,
            total: history.length
          }
        };
      } catch (error: any) {
        console.error("Error getting user point history:", error);
        throw new Error(error.message || "Failed to retrieve point history");
      }
    },

    getUserPointSummary: async (
      _: any,
      { userId }: { userId: string }
    ) => {
      try {
        // Validate user ID is provided
        if (!userId) {
          throw new Error("User ID is required");
        }

        // Validate userId
        if (!mongoose.Types.ObjectId.isValid(userId)) {
          throw new Error("Invalid user ID");
        }

        const summary = await LoyaltyPointCalculationService.getUserPointSummary(userId);

        return {
          summary: summary.map((item: any) => ({
            transactionType: item._id,
            totalPoints: item.totalPoints,
            count: item.count,
            lastTransaction: item.lastTransaction.toISOString()
          })),
          userId: userId
        };
      } catch (error: any) {
        console.error("Error getting user point summary:", error);
        throw new Error(error.message || "Failed to retrieve point summary");
      }
    },

    getUserPointsBalance: async (
      _: any,
      { userId }: { userId: string }
    ) => {
      try {
        // Validate user ID is provided
        if (!userId) {
          throw new Error("User ID is required");
        }

        // Validate userId
        if (!mongoose.Types.ObjectId.isValid(userId)) {
          throw new Error("Invalid user ID");
        }

        const balance = await LoyaltyPointCalculationService.getUserLoyaltyPoints(userId);

        return {
          userId: userId,
          balance
        };
      } catch (error: any) {
        console.error("Error getting user points balance:", error);
        throw new Error(error.message || "Failed to retrieve points balance");
      }
    },

    // Get point usage suggestions for an order
    getPointUsageSuggestions: async (_: any, { input }: { input: { orderAmount: number; userId: string } }) => {
      try {
        const { orderAmount, userId } = input;

        // Validate order amount
        if (!orderAmount || orderAmount <= 0) {
          throw new Error("Valid order amount is required");
        }

        // Validate user ID is provided
        if (!userId) {
          throw new Error("User ID is required");
        }

        // Validate user ID format
        if (!mongoose.Types.ObjectId.isValid(userId)) {
          throw new Error("Invalid user ID format");
        }

        // Get point usage suggestions
        const suggestions = await LoyaltyPointUsageService.getPointUsageSuggestions(
          userId,
          orderAmount
        );

        return suggestions;
      } catch (error: any) {
        console.error("Error getting point usage suggestions:", error);
        throw new Error(error.message || "Failed to retrieve point usage suggestions");
      }
    }
  }
};

export default pointTransactionResolvers;
