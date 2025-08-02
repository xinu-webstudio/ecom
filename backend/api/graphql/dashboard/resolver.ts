import { IResolvers } from "@graphql-tools/utils";
import { Order } from "../../models/order.model";
import { User } from "../../models/user.model";
import { Product } from "../../models/product.model";
import constants from "../../constants";
import { Expense } from "../../models/expense.model";
import { PurchaseModel } from "../../models/purchase.model";
import { endOfWeek, startOfWeek } from "date-fns";
interface Transaction {
  totalCustomer: number;
  totalProduct: number;
  totalSales: number;
}
interface OrderAnalytics {
  totalOrders: number;
  profit: number;
  recentTransactions: any[];
  weeklySales: WeeklySale[];
  weeklyProfit: number;
  topProducts: TopProduct[];
  transaction: Transaction;
  topCustomers: any;
  topDrivers: any;
  dailyOrder: any;
  dailyCustomer: any;
}

interface WeeklySale {
  date: string;
  totalSales: number;
  orderCount: number;
}

interface TopProduct {
  productName: string;
  totalQuantity: number;
  totalOrders: number;
}

const resolvers: IResolvers = {
  Query: {
    async getOrderAnalytics(): Promise<OrderAnalytics> {
      const today = new Date();
      const lastWeekStart = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

      // Get total orders count
      const totalOrders = await Order.countDocuments();
      const totalSales = await Order.aggregate([
        {
          // Only include completed/successful orders if needed
          $match: {
            orderStatus: constants.ORDERSTATUS.DELIVERED,
          },
        },
        {
          $group: {
            _id: null,
            totalSalesRevenue: { $sum: "$totalAmount" },
            totalOrders: { $sum: 1 },
            averageOrderValue: { $avg: "$totalAmount" },
          },
        },
        {
          // Cleanup output format
          $project: {
            _id: 0,
            totalSalesRevenue: 1,
            totalOrders: 1,
            averageOrderValue: { $round: ["$averageOrderValue", 2] },
          },
        },
      ]);

      // 2. Calculate Total Purchase Cost
      const totalPurchaseCost = await PurchaseModel.aggregate([
        {
          $group: {
            _id: null,
            totalCost: { $sum: { $multiply: ["$price", "$quantity"] } },
          },
        },
      ]);

      // 3. Calculate Total Expenses
      const totalExpenses = await Expense.aggregate([
        {
          $group: {
            _id: null,
            totalExpense: { $sum: "$amount" },
          },
        },
      ]);
      const startOfCurrentWeek = startOfWeek(new Date(), { weekStartsOn: 1 }); // Monday
      const endOfCurrentWeek = endOfWeek(new Date(), { weekStartsOn: 1 });
      const weeklyExpenses = await Expense.aggregate([
        {
          $match: {
            createdAt: { $gte: startOfCurrentWeek, $lt: endOfCurrentWeek },
          },
        },
        {
          $group: {
            _id: null,
            weeklyExpense: { $sum: "$amount" },
          },
        },
      ]);

      const weeklyPurchaseCost = await PurchaseModel.aggregate([
        {
          $match: {
            createdAt: { $gte: startOfCurrentWeek, $lt: endOfCurrentWeek },
          },
        },
        {
          $group: {
            _id: null,
            weeklyCost: { $sum: { $multiply: ["$price", "$quantity"] } },
          },
        },
      ]);
      const weeklySale = await Order.aggregate([
        {
          $match: {
            createdAt: { $gte: startOfCurrentWeek, $lt: endOfCurrentWeek },
          },
        },
        {
          $group: {
            _id: null,
            weeklySalesRevenue: {
              $sum: { $multiply: ["$price", "$quantity"] },
            },
          },
        },
      ]);
      // Extract values (set default to 0 if undefined)
      const salesRevenue = totalSales[0]?.totalSalesRevenue || 0;
      const purchaseCost = totalPurchaseCost[0]?.totalCost || 0;
      const expenses = totalExpenses[0]?.totalExpense || 0;
      const weeklySalesRevenue = weeklySale[0]?.weeklySalesRevenue || 0;
      const weeklyCost = weeklyPurchaseCost[0]?.weeklyCost || 0;
      const weeklyExpense = weeklyExpenses[0]?.weeklyExpense || 0;
      // 4. Calculate Profit (All-time & Weekly)
      const profit = salesRevenue - (purchaseCost + expenses);
      const weeklyProfit = weeklySalesRevenue - (weeklyCost + weeklyExpense);
      const profitPercentage =
        salesRevenue > 0 ? (profit / salesRevenue) * 100 : 0;
      // Get recent transactions
      const recentTransactions = await Order.find()
        .sort({ "orderTimeline.orderCreated": -1 })
        .limit(10)
        .select({
          _id: 1,
          "orderTimeline.orderCreated": 1,
          totalAmount: 1,
          paymentStatus: 1,
          "shippingAddress.fullname": 1,
        })
        .lean();

      // Get weekly sales
      const weeklySales = await Order.aggregate([
        {
          $match: {
            "orderTimeline.orderCreated": { $exists: true, $ne: "" },
            $expr: {
              $gte: [{ $toDate: "$orderTimeline.orderCreated" }, lastWeekStart],
            },
            orderStatus: { $ne: "cancelled" },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: { $toDate: "$orderTimeline.orderCreated" },
              },
            },
            totalSales: { $sum: "$totalAmount" },
            orderCount: { $sum: 1 },
          },
        },
        {
          $sort: { _id: 1 },
        },
      ]);

      const topProducts = await Order.aggregate([
        { $unwind: "$orderedProducts" },
        {
          $group: {
            _id: "$orderedProducts.product",
            totalQuantity: { $sum: "$orderedProducts.quantity" },
            totalOrders: { $sum: 1 },
          },
        },
        { $sort: { totalQuantity: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: "products",
            localField: "_id",
            foreignField: "_id",
            as: "productDetails",
          },
        },
        { $unwind: "$productDetails" },
        {
          $project: {
            totalQuantity: 1,
            totalOrders: 1,
            productName: "$productDetails.name",
            image: "$productDetails.images",
          },
        },
      ]);
      const stats = await Promise.all([
        User.aggregate([
          { $match: { role: "CUSTOMER" } }, // Filter for customers
          { $count: "totalCustomers" },
        ]),
        Product.aggregate([{ $count: "totalProducts" }]),
        Order.aggregate([
          { $match: { orderStatus: { $ne: "cancelled" } } }, // Exclude cancelled orders
          { $group: { _id: null, totalSales: { $sum: "$totalAmount" } } },
        ]),
      ]);
      const dailyOrder = await Order.getDailyOrders();
      const topCustomers = await Order.getTopCustomers();
      const topDrivers = await Order.getTopDrivers();
      const customer = await User.getNewCustomersPerDay();
      return {
        totalOrders,
        profit: parseFloat(profitPercentage.toFixed(3)),
        recentTransactions: recentTransactions.map((order) => ({
          id: order._id.toString(),
          date: order.orderTimeline.orderCreated,
          amount: order.totalAmount,
          paymentMethod: order.transactionDetails?.paymentMethod,
          customerName: order.shippingAddress.fullname,
        })),
        weeklySales: weeklySales.map((sale) => ({
          date: sale._id,
          totalSales: sale.totalSales,
          orderCount: sale.orderCount,
        })),
        weeklyProfit,
        topProducts,
        topCustomers,
        topDrivers,
        dailyCustomer: customer,
        dailyOrder: dailyOrder,
        transaction: {
          totalCustomer: stats[0][0]?.totalCustomers || 0,
          totalProduct: stats[1][0]?.totalProducts || 0,
          totalSales: stats[2][0]?.totalSales || 0,
        },
      };
    },
    async getLowStockProducts() {
      try {
        return Product.find({
          $expr: {
            $lt: [
              "$inventoryDetails.remainingStock",
              "$inventoryDetails.reorderPoint",
            ],
          },
        });
      } catch (error) {
        console.error("Error fetching low stock products:", error);
        throw error;
      }
    },

    async getAllSalesStats(_, __, { models }) {
      const now = new Date();

      // Create separate date objects for each range to avoid mutation
      const weekStart = new Date(now.getTime());
      weekStart.setDate(weekStart.getDate() - 7);

      const monthStart = new Date(now.getTime());
      monthStart.setMonth(monthStart.getMonth() - 1);

      const yearStart = new Date(now.getTime());
      yearStart.setFullYear(yearStart.getFullYear() - 1);

      const pipeline = (startDate: Date, endDate: Date) => [
        {
          $match: {
            "orderTimeline.orderCreated": {
              $gte: startDate.toISOString(),
              $lte: endDate.toISOString(),
            },
            orderStatus: "delivered",
          },
        },
        {
          $unwind: "$orderedProducts",
        },
        {
          $lookup: {
            from: "products",
            localField: "orderedProducts.product",
            foreignField: "_id",
            as: "productDetails",
          },
        },
        {
          $unwind: {
            path: "$productDetails",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $group: {
            _id: "$productDetails.category",
            totalSales: {
              $sum: {
                $multiply: [
                  "$orderedProducts.quantity",
                  { $ifNull: ["$productDetails.sellingPrice", 0] },
                ],
              },
            },
            totalQuantity: { $sum: "$orderedProducts.quantity" },
          },
        },
        {
          $lookup: {
            from: "categories",
            localField: "_id",
            foreignField: "_id",
            as: "categoryDetails",
          },
        },
        {
          $unwind: {
            path: "$categoryDetails",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $project: {
            _id: 0,
            categoryName: {
              $ifNull: ["$categoryDetails.name", "Unknown Category"],
            },
            totalSales: 1,
            totalQuantity: 1,
          },
        },
        {
          $sort: {
            categoryName: 1,
          },
        },
      ];

      try {
        const [weeklySales, monthlySales, yearlySales] = await Promise.all([
          Order.aggregate(pipeline(weekStart, now) as any),
          Order.aggregate(pipeline(monthStart, now) as any),
          Order.aggregate(pipeline(yearStart, now) as any),
        ]);
        return {
          weeklySales,
          monthlySales,
          yearlySales,
        };
      } catch (error: any) {
        console.error("Detailed error:", error);
        throw new Error(`Error fetching sales stats: ${error.message}`);
      }
    },

    async getSalesByDateRange(_, { dateRange }, { models }) {
      const { startDate, endDate } = dateRange;

      try {
        const pipeline = [
          {
            $match: {
              createdAt: {
                $gte: new Date(startDate),
                $lte: new Date(endDate),
              },
              orderStatus: constants.ORDERSTATUS.DELIVERED,
            },
          },
          {
            $unwind: "$orderedProducts",
          },
          {
            $lookup: {
              from: constants.DB.PRODUCT,
              localField: "orderedProducts.product",
              foreignField: "_id",
              as: "productDetails",
            },
          },
          {
            $unwind: "$productDetails",
          },
          {
            $group: {
              _id: "$productDetails.category",
              totalSales: {
                $sum: {
                  $multiply: [
                    "$orderedProducts.quantity",
                    "$productDetails.price",
                  ],
                },
              },
              totalQuantity: { $sum: "$orderedProducts.quantity" },
            },
          },
          {
            $lookup: {
              from: "categories",
              localField: "_id",
              foreignField: "_id",
              as: "categoryDetails",
            },
          },
          {
            $unwind: "$category",
          },
          {
            $project: {
              _id: 0,
              categoryName: "$category.name",
              totalSales: 1,
              totalQuantity: 1,
            },
          },
        ];
        return await Order.aggregate(pipeline);
      } catch (error: any) {
        throw new Error(`Error fetching sales by date range: ${error.message}`);
      }
    },
  },
};
export default resolvers;
