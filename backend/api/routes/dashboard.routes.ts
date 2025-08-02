/*
 *total orders
 *total revenue
 * transaction (sales,customer,products)
 *daily order need to ask
 *new customer need to ask
 *sales overview
 *recent transaction (order)
 *weekly sales
 *total selling products
 *low stock products
 *new orders
 *top customer
 *drivers
 * */
import { Order } from "../models/order.model";
import constants from "../constants";
// Assuming you have an Order model

export const getOrderAnalytics = async () => {
  const today = new Date();
  const lastWeekStart = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

  // Get total orders count
  const totalOrders = await Order.countDocuments();

  // Get recent transactions (last 10 orders)
  const recentTransactions = await Order.find({
    status: constants.ORDERSTATUS.DELIVERED,
  })
    .sort({ "orderTimeline.orderCreated": -1 })
    .limit(10)
    .select({
      totalAmount: 1,
      "transactionDetails.paymentMethod": 1,
    });

  // Get weekly sales data
  const weeklySales = await Order.aggregate([
    {
      $match: {
        "orderTimeline.orderCreated": { $gte: lastWeekStart },
        orderStatus: { $ne: "cancelled" },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: {
            format: "%Y-%m-%d",
            date: "$orderTimeline.orderCreated",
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
  const topSellingProducts = await Order.aggregate([
    {
      $unwind: "$orderedProducts",
    },
    {
      $group: {
        _id: "$orderedProducts.product",
        totalQuantity: { $sum: "$orderedProducts.quantity" },
        totalOrders: { $sum: 1 },
      },
    },
    {
      $sort: { totalQuantity: -1 },
    },
    {
      $limit: 5,
    },
    {
      // Lookup to get product details
      $lookup: {
        from: constants.DB.PRODUCT,
        localField: "_id",
        foreignField: "_id",
        as: "productDetails",
      },
    },
    {
      $unwind: "$productDetails",
    },
    {
      $project: {
        productName: "$productDetails.name",
        totalQuantity: 1,
        totalOrders: 1,
      },
    },
  ]);

  return {
    totalOrders,
    recentTransactions,
    weeklySales,
    topSellingProducts,
  };
};
