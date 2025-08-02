import { Order } from "../../models/order.model";
import { Expense } from "../../models/expense.model";
import { PurchaseModel } from "../../models/purchase.model";

const resolvers = {
  Query: {
    getProfitLoss: async () => {
      try {
        const grossSalesResult = await Order.aggregate([
          { $match: { cancellation: { $exists: false } } },
          { $group: { _id: null, total: { $sum: "$totalAmount" } } },
        ]);
        const grossSales = grossSalesResult[0]?.total || 0;

        // 2. Goods Return
        const goodsReturnResult = await Order.aggregate([
          { $match: { cancellation: { $exists: true } } },
          { $group: { _id: null, total: { $sum: "$totalAmount" } } },
        ]);
        const goodsReturn = goodsReturnResult[0]?.total || 0;

        // 3. Discounts
        const discountsResult = await Order.aggregate([
          { $group: { _id: null, total: { $sum: "$billDetails.discount" } } },
        ]);
        const discounts = discountsResult[0]?.total || 0;

        // 4. Bad Debts
        const badDebtsResult = await Expense.aggregate([
          { $match: { expenseCategory: "Bad Debts" } },
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ]);
        const badDebts = badDebtsResult[0]?.total || 0;

        // 5. Cost of Goods Sold (COGS)
        const cogsResult = await PurchaseModel.aggregate([
          {
            $project: {
              totalCost: {
                $cond: {
                  if: { $gt: [{ $size: { $ifNull: ["$attributes", []] } }, 0] },
                  then: {
                    $sum: {
                      $map: {
                        input: "$attributes",
                        as: "attr",
                        in: { $multiply: ["$$attr.price", "$$attr.quantity"] },
                      },
                    },
                  },
                  else: { $multiply: ["$price", "$quantity"] },
                },
              },
            },
          },
          { $group: { _id: null, total: { $sum: "$totalCost" } } },
        ]);
        const cogs = cogsResult[0]?.total || 0;

        const categoryTotals = await Expense.aggregate([
          {
            $group: {
              _id: "$expenseCategory",
              totalAmount: { $sum: "$amount" },
            },
          },
          {
            $sort: { totalAmount: -1 },
          },
        ]);

        // Calculate total expenses
        const totalExpenses = categoryTotals.reduce(
          (sum, cat) => sum + cat.totalAmount,
          0,
        );

        // Format the results
        const expenseSummary = categoryTotals.map((cat) => ({
          category: cat._id,
          amount: cat.totalAmount,
        }));

        // 6. Income From Revenue
        const incomeFromRevenue =
          grossSales - goodsReturn - discounts - badDebts - cogs;

        // Return the financial metrics
        return {
          grossSales,
          goodsReturn,
          discounts,
          badDebts,
          cogs,
          incomeFromRevenue,
          expenseSummary,
          totalExpenses,
        };
      } catch (error) {
        console.error("Error fetching financial metrics:", error);
        throw new Error("Failed to fetch financial metrics");
      }
    },
  },
};

export default resolvers;
