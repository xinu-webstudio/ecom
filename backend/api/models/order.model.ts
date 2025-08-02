import mongoose, { Model, Schema } from "mongoose";
import { IOrder, IOrderedProduct } from "../types/order.types";
import constants from "../constants";
import { User } from "./user.model";
import { IProduct, Product } from "./product.model";
import { Coupon } from "./coupons.model";

import { pointPerReferral } from "./reward.model";
interface OrderModel extends Model<IOrder> {
  getDailyOrders(daysBack?: number): Promise<any>;
  getTopCustomers(): Promise<any>;
  getTopDrivers(): Promise<any>;
  getProductWiseSalesReport(
    period?: "daily" | "weekly" | "monthly" | "yearly",
    date?: Date
  ): Promise<any>;
  getCategoryWiseSalesReport(
    period?: "daily" | "weekly" | "monthly" | "yearly",
    date?: Date
  ): Promise<any>;
  getBrandWiseSalesReport(
    period?: "daily" | "weekly" | "monthly" | "yearly",
    date?: Date
  ): Promise<any>;
  getDeliveryPerformanceReport(
    thresholdHours?: number,
    period?: "daily" | "weekly" | "monthly" | "yearly",
    date?: Date
  ): Promise<any>;
  getOrderStatusReport(): Promise<any>;
}
const orderedProductSchema = new Schema<IOrderedProduct>(
  {
    quantity: {
      type: Number,
    },
    product: {
      type: Schema.Types.ObjectId,
      ref: constants.DB.PRODUCT,
    },
    attributes: {
      type: Schema.Types.Mixed,
      default: null,
    },
  },
  { _id: false }
);

const orderSchema = new Schema<IOrder>(
  {
    customer: {
      type: Schema.Types.ObjectId,
      ref: constants.DB.USER,
      required: true,
    },
    shippingAddress: {
      fullname: { type: String },
      address: { type: String },
      phone: { type: String },
      landmark: { type: String },
      email: { type: String },
    },
    billingAddress: {
      fullname: { type: String },
      address: { type: String },
      landmark: { type: String },
      phone: { type: String },
      email: { type: String },
    },

    orderedProducts: [orderedProductSchema],
    orderStatus: {
      type: String,
      enum: Object.values(constants.ORDERSTATUS),
      default: constants.ORDERSTATUS.PENDING,
    },
    paymentStatus: {
      type: String,
    },
    billDetails: {
      subTotalItemPrice: {
        type: Number,
      },
      shippingCost: {
        type: Number,
      },
      discount: {
        type: Number,
      },
      coupon: [
        {
          type: Schema.Types.ObjectId,
          ref: constants.DB.COUPON,
        },
      ],
      appliedDiscounts: [
        {
          discountRule: {
            type: Schema.Types.ObjectId,
            ref: constants.DB.DISCOUNT_RULE,
          },
          discountAmount: {
            type: Number,
            min: 0,
          },
          discountType: {
            type: String,
            enum: ["percentage", "fixed_amount"],
          },
          reason: {
            type: String,
          },
        },
      ],
      totalDiscountAmount: {
        type: Number,
        default: 0,
        min: 0,
      },
      totalBill: {
        type: Number,
      },
      // Loyalty points usage tracking
      loyaltyPointsUsed: {
        type: Number,
        default: 0,
        min: 0,
      },
      loyaltyPointsDiscount: {
        type: Number,
        default: 0,
        min: 0,
      },
    },
    orderTimeline: {
      orderCreated: {
        type: Date,
        default: Date.now,
      },
      orderConfirmation: {
        type: String,
        default: null,
      },
      pickUp: {
        type: String,
        default: null,
      },
      canceled: {
        by: {
          type: Schema.Types.ObjectId,
          ref: constants.DB.USER,
        },
        date: {
          type: String,
        },
        reason: {
          type: String,
          default: null,
        },
      },
      deliveryAssignment: {
        type: String,
        default: null,
      },
      outForDelivery: {
        type: String,
        default: null,
      },
      orderHandOver: {
        type: String,
        default: null,
      },
      deliveryCompletion: {
        type: String,
        default: null,
      },
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
      // validate: {
      //   validator: i,
      //   message: "Total amount must be an integer",
      // },
    },
    loyaltyPointsToUse: {
      type: Number,
      default: 0,
      min: 0,
    },
    deliveryPerson: {
      type: Schema.Types.ObjectId,
      ref: constants.DB.USER,
    },
    deliveryStatus: {
      type: String,
      default: "unassigned",
    },
    transactionDetails: {
      image: String,
      transactionId: String,
      payment: Number,
      remainingPayment: Number,
      paymentMethod: {
        type: String,
        enum: ["online", "cash"],
      },
    },
    cancellation: {
      reason: { type: String },
      date: { type: Date },
    },
  },
  {
    timestamps: true,
  }
);
orderSchema.pre("save", function (next) {
  console.log(
    "Current timeline:",
    this.orderTimeline,
    typeof this.orderTimeline
  );
  next();
});

// Pre-save hook to calculate totals and discounts for new orders
orderSchema.pre("save", async function (next) {
  if (this.isNew) {
    try {
      // Import here to avoid circular dependency
      const { DiscountCalculationService } = await import(
        "../services/discountCalculation.service"
      );
      const { Product } = await import("./product.model");

      // Calculate the correct total amount from ordered products
      let calculatedSubTotal = 0;

      for (const orderedProduct of this.orderedProducts) {
        // Get the product details to ensure we have the correct price
        const product = await Product.findById(orderedProduct.product);
        if (product) {
          // Use discountPrice if available, otherwise use sellingPrice
          const price = product.discountPrice || product.sellingPrice;
          calculatedSubTotal += price * orderedProduct.quantity;
        }
      }

      // Update the bill details with calculated values
      this.billDetails.subTotalItemPrice = calculatedSubTotal;
      this.billDetails.shippingCost = this.billDetails.shippingCost || 0;
      this.totalAmount = calculatedSubTotal + this.billDetails.shippingCost;

      // Extract categories and products from ordered products
      const productIds = this.orderedProducts.map((item) =>
        item.product.toString()
      );

      // Calculate applicable discounts using the calculated total
      const discountResult =
        await DiscountCalculationService.calculateDiscounts(
          this.customer.toString(),
          this.totalAmount,
          [], // Categories would need to be extracted from products
          productIds
        );

      // Apply the best discount if available
      if (discountResult.bestDiscount) {
        const bestDiscount = discountResult.bestDiscount;

        // Add to applied discounts
        if (!this.billDetails.appliedDiscounts) {
          this.billDetails.appliedDiscounts = [];
        }

        this.billDetails.appliedDiscounts.push({
          discountRule: bestDiscount.rule._id,
          discountAmount: bestDiscount.calculatedDiscount,
          discountType: bestDiscount.rule.discountType,
          reason: bestDiscount.reason,
        });

        // Update total discount amount
        this.billDetails.totalDiscountAmount = bestDiscount.calculatedDiscount;

        // Update total bill
        this.billDetails.totalBill = discountResult.finalAmount;
        this.totalAmount = discountResult.finalAmount;

        // Create order discount record
        await DiscountCalculationService.applyDiscountToOrder(
          this._id.toString(),
          bestDiscount.rule,
          bestDiscount.calculatedDiscount,
          discountResult.totalOriginalAmount
        );
      } else {
        // No discount applied, set totalBill to totalAmount
        this.billDetails.totalBill = this.totalAmount;
        this.billDetails.totalDiscountAmount = 0;
      }
      console.log((this as any).loyaltyPointsToUse);

      // Process loyalty points usage if specified
      if (
        (this as any).loyaltyPointsToUse &&
        (this as any).loyaltyPointsToUse > 0
      ) {
        try {
          const { LoyaltyPointUsageService } = await import(
            "../services/loyaltyPointUsage.service"
          );

          const pointUsageResult =
            await LoyaltyPointUsageService.processPointUsage({
              userId: this.customer.toString(),
              pointsToUse: (this as any).loyaltyPointsToUse,
              orderAmount: this.totalAmount,
              skipDeliveryFee: (this as any).skipDeliveryFee || false,
            });

          if (pointUsageResult.success) {
            // Update bill details with loyalty points information
            this.billDetails.loyaltyPointsUsed = pointUsageResult.pointsUsed;
            this.billDetails.loyaltyPointsDiscount =
              pointUsageResult.discountAmount;

            // Update total amounts
            const currentTotalDiscount =
              this.billDetails.totalDiscountAmount || 0;
            this.billDetails.totalDiscountAmount =
              currentTotalDiscount + pointUsageResult.discountAmount;

            // Update final amounts
            this.billDetails.totalBill = pointUsageResult.finalOrderAmount;
            this.totalAmount = pointUsageResult.finalOrderAmount;

            // Apply points deduction to user account
            await LoyaltyPointUsageService.applyPointUsage(
              this.customer.toString(),
              pointUsageResult.pointsUsed,
              this._id.toString(),
              pointUsageResult.discountAmount
            );
          } else {
            console.error(
              "Loyalty points usage failed:",
              pointUsageResult.message
            );
            // Don't fail order creation, just log the error
          }
        } catch (error) {
          console.error("Error processing loyalty points usage:", error);
          // Don't fail the order creation if point processing fails
        }
      }
    } catch (error) {
      console.error("Error calculating discounts for order:", error);
      // Don't fail the order creation if discount calculation fails
    }
  }
  next();
});
orderSchema.static("getDailyOrders", function (daysBack: number = 7) {
  const endDate = new Date();
  endDate.setHours(23, 59, 59, 999);
  const startDate = new Date();
  startDate.setDate(endDate.getDate() - daysBack);
  startDate.setHours(0, 0, 0, 0);

  return this.aggregate([
    {
      $match: {
        createdAt: {
          $gte: startDate,
          $lte: endDate,
        },
      },
    },
    {
      $group: {
        _id: {
          date: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
              timezone: "Asia/Kathmandu",
            },
          },
          dayOfWeek: { $dayOfWeek: "$createdAt" },
        },
        totalOrders: { $sum: 1 },
        totalAmount: { $sum: "$totalAmount" },
      },
    },
    {
      $project: {
        _id: 0,
        date: "$_id.date",
        dayOfWeek: {
          $switch: {
            branches: [
              { case: { $eq: ["$_id.dayOfWeek", 1] }, then: "Sunday" },
              { case: { $eq: ["$_id.dayOfWeek", 2] }, then: "Monday" },
              { case: { $eq: ["$_id.dayOfWeek", 3] }, then: "Tuesday" },
              { case: { $eq: ["$_id.dayOfWeek", 4] }, then: "Wednesday" },
              { case: { $eq: ["$_id.dayOfWeek", 5] }, then: "Thursday" },
              { case: { $eq: ["$_id.dayOfWeek", 6] }, then: "Friday" },
              { case: { $eq: ["$_id.dayOfWeek", 7] }, then: "Saturday" },
            ],
            default: "Unknown",
          },
        },
        totalOrders: 1,
        totalAmount: 1,
      },
    },
    {
      $sort: { date: 1 },
    },
  ]);
});

orderSchema.static(
  "getTopCustomers",
  function (daysBack: number = 7, limit: number = 10) {
    const endDate = new Date();
    endDate.setHours(23, 59, 59, 999);
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - daysBack);
    startDate.setHours(0, 0, 0, 0);

    return this.aggregate([
      {
        $match: {
          createdAt: {
            $gte: startDate,
            $lte: endDate,
          },
          customer: { $exists: true, $ne: null },
          totalAmount: { $exists: true, $ne: null },
        },
      },
      {
        $group: {
          _id: {
            customer: "$customer",
            dayOfWeek: { $dayOfWeek: "$createdAt" },
          },
          dailyAmount: { $sum: "$totalAmount" },
          dailyOrders: { $sum: 1 },
        },
      },
      {
        $group: {
          _id: "$_id.customer",
          totalAmount: { $sum: "$dailyAmount" },
          totalOrders: { $sum: "$dailyOrders" },

          dailyStats: {
            $push: {
              dayOfWeek: "$_id.dayOfWeek",
              amount: "$dailyAmount",
              orders: "$dailyOrders",
            },
          },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "customerDetails",
        },
      },
      {
        $unwind: {
          path: "$customerDetails",
          preserveNullAndEmptyArrays: false,
        },
      },
      {
        $project: {
          customerName: "$customerDetails.name",
          images: "$customerDetails.image",
          totalAmount: 1,
          totalOrders: 1,
          loyaltyPoints: "$customerDetails.loyaltyPoints",
        },
      },
      {
        $sort: { totalAmount: -1 },
      },
      {
        $limit: limit,
      },
    ]);
  }
);

orderSchema.static("getTopDrivers", function (limit: number = 10) {
  return this.aggregate([
    {
      $match: {
        deliveryPerson: { $exists: true, $ne: null },
        orderStatus: constants.ORDERSTATUS.DELIVERED,
        totalAmount: { $exists: true, $ne: null },
      },
    },
    {
      $group: {
        _id: "$deliveryPerson",
        totalAmountDelivered: { $sum: "$totalAmount" },
        totalOrdersDelivered: { $sum: 1 },
      },
    },
    {
      $lookup: {
        from: "users", // Make sure this matches your actual collection name
        localField: "_id",
        foreignField: "_id",
        as: "driverDetails",
      },
    },
    {
      $unwind: {
        path: "$driverDetails",
        preserveNullAndEmptyArrays: false,
      },
    },
    {
      $project: {
        driverName: "$driverDetails.name",
        phone: "$driverDetails.phone",
        images: "$driverDetails.image",
        totalAmountDelivered: 1,
        totalOrdersDelivered: 1,
      },
    },
    {
      $sort: { totalAmountDelivered: -1 },
    },
    {
      $limit: limit,
    },
  ]);
});
orderSchema.static("getNewCustomersPerDay", function () {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  return this.aggregate([
    {
      $match: {
        createdAt: {
          $gte: today,
          $lte: tomorrow,
        },
      },
    },
    {
      $group: {
        _id: "$customer",
        firstOrderDate: { $min: "$createdAt" },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: {
            format: "%Y-%m-%d",
            date: "$firstOrderDate",
            timezone: "Asia/Kathmandu",
          },
        },
        newCustomers: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);
});
function getDateRange(
  period: "daily" | "weekly" | "monthly" | "yearly",
  date?: Date
): { startDate: Date; endDate: Date } {
  const endDate = date ? new Date(date) : new Date();
  endDate.setHours(23, 59, 59, 999);

  const startDate = new Date(endDate);

  switch (period) {
    case "daily":
      startDate.setHours(0, 0, 0, 0);
      break;
    case "weekly":
      // Start from 6 days ago (for a 7-day week including today)
      startDate.setDate(endDate.getDate() - 6);
      startDate.setHours(0, 0, 0, 0);
      break;
    case "monthly":
      // Go back to the first day of the current month
      startDate.setDate(1);
      startDate.setHours(0, 0, 0, 0);
      break;
    case "yearly":
      // Go back to the first day of the current year
      startDate.setMonth(0, 1);
      startDate.setHours(0, 0, 0, 0);
      break;
  }

  return { startDate, endDate };
}
// Product-wise Sales Report with period filter
orderSchema.static(
  "getProductWiseSalesReport",
  function (period?: "daily" | "weekly" | "monthly" | "yearly", date?: Date) {
    const { startDate, endDate } = period
      ? getDateRange(period, date)
      : { startDate: null, endDate: null };

    // Start with a base pipeline
    const pipeline = [];

    // Add date filter if period is specified
    if (period) {
      pipeline.push({
        $match: {
          createdAt: {
            $gte: startDate,
            $lte: endDate,
          },
        },
      });
    }

    // Add the rest of the pipeline
    pipeline.push(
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
        $unwind: "$productDetails",
      },
      {
        $lookup: {
          from: constants.DB.CATEGORY,
          localField: "productDetails.category",
          foreignField: "_id",
          as: "categoryDetails",
        },
      },
      {
        $unwind: "$categoryDetails",
      },
      {
        $lookup: {
          from: "attribute_brands",
          localField: "productDetails.brand",
          foreignField: "_id",
          as: "brandDetails",
        },
      },
      {
        $unwind: "$brandDetails",
      },
      {
        $group: {
          _id: {
            category: "$categoryDetails.name",
            brand: "$brandDetails.name",
            product: "$productDetails.name",
          },
          unitsSold: { $sum: "$orderedProducts.quantity" },
          totalRevenue: {
            $sum: {
              $multiply: [
                "$orderedProducts.quantity",
                "$productDetails.sellingPrice",
              ],
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          category: "$_id.category",
          brand: "$_id.brand",
          product: "$_id.product",
          unitsSold: 1,
          totalRevenue: 1,
        },
      },
      {
        $sort: { category: 1, brand: 1, product: 1 },
      }
    );

    return this.aggregate(pipeline as any);
  }
);

// Category-wise Sales Report with period filter
orderSchema.static(
  "getCategoryWiseSalesReport",
  function (period?: "daily" | "weekly" | "monthly" | "yearly", date?: Date) {
    const { startDate, endDate } = period
      ? getDateRange(period, date)
      : { startDate: null, endDate: null };

    // Start with a base pipeline
    const pipeline = [];

    // Add date filter if period is specified
    if (period) {
      pipeline.push({
        $match: {
          createdAt: {
            $gte: startDate,
            $lte: endDate,
          },
        },
      });
    }

    // Add the rest of the pipeline
    pipeline.push(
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
        $unwind: "$productDetails",
      },
      {
        $lookup: {
          from: constants.DB.CATEGORY,
          localField: "productDetails.category",
          foreignField: "_id",
          as: "categoryDetails",
        },
      },
      {
        $unwind: "$categoryDetails",
      },
      {
        $group: {
          _id: "$categoryDetails.name",
          totalOrders: { $sum: 1 },
          totalRevenue: {
            $sum: {
              $multiply: [
                "$orderedProducts.quantity",
                "$productDetails.sellingPrice",
              ],
            },
          },
        },
      },
      {
        $group: {
          _id: null,
          totalRevenueAllCategories: { $sum: "$totalRevenue" },
          categories: { $push: "$$ROOT" },
        },
      },
      {
        $unwind: "$categories",
      },
      {
        $project: {
          _id: 0,
          category: "$categories._id",
          totalOrders: "$categories.totalOrders",
          totalRevenue: "$categories.totalRevenue",
          percentageShare: {
            $cond: {
              if: { $ne: ["$totalRevenueAllCategories", 0] },
              then: {
                $multiply: [
                  {
                    $divide: [
                      "$categories.totalRevenue",
                      "$totalRevenueAllCategories",
                    ],
                  },
                  100,
                ],
              },
              else: 0,
            },
          },
        },
      },
      {
        $sort: { category: 1 },
      }
    );

    return this.aggregate(pipeline as any);
  }
);

// Brand-wise Sales Report with period filter
orderSchema.static(
  "getBrandWiseSalesReport",
  function (period?: "daily" | "weekly" | "monthly" | "yearly", date?: Date) {
    const { startDate, endDate } = period
      ? getDateRange(period, date)
      : { startDate: null, endDate: null };

    // Start with a base pipeline
    const pipeline = [];

    // Add date filter if period is specified
    if (period) {
      pipeline.push({
        $match: {
          createdAt: {
            $gte: startDate,
            $lte: endDate,
          },
        },
      });
    }

    // Add the rest of the pipeline
    pipeline.push(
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
        $unwind: "$productDetails",
      },
      {
        $lookup: {
          from: "attribute_brands",
          localField: "productDetails.brand",
          foreignField: "_id",
          as: "brandDetails",
        },
      },
      {
        $unwind: "$brandDetails",
      },
      {
        $group: {
          _id: "$brandDetails.name",
          totalOrders: { $sum: 1 },
          totalRevenue: {
            $sum: {
              $multiply: [
                "$orderedProducts.quantity",
                "$productDetails.sellingPrice",
              ],
            },
          },
        },
      },
      {
        $group: {
          _id: null,
          totalRevenueAllBrands: { $sum: "$totalRevenue" },
          brands: { $push: "$$ROOT" },
        },
      },
      {
        $unwind: "$brands",
      },
      {
        $project: {
          _id: 0,
          brand: "$brands._id",
          totalOrders: "$brands.totalOrders",
          totalRevenue: "$brands.totalRevenue",
          percentageShare: {
            $cond: {
              if: { $ne: ["$totalRevenueAllBrands", 0] },
              then: {
                $multiply: [
                  {
                    $divide: ["$brands.totalRevenue", "$totalRevenueAllBrands"],
                  },
                  100,
                ],
              },
              else: 0,
            },
          },
        },
      },
      {
        $sort: { brand: 1 },
      }
    );

    return this.aggregate(pipeline as any);
  }
);
orderSchema.static(
  "getDeliveryPerformanceReport",
  function (
    thresholdHours: number = 24,
    period?: "daily" | "weekly" | "monthly" | "yearly",
    date?: Date
  ): any {
    const thresholdMs = thresholdHours * 60 * 60 * 1000; // Convert hours to milliseconds

    // Get date range based on period
    let startDate: Date, endDate: Date;
    const endDateBase = date ? new Date(date) : new Date();
    endDate = new Date(endDateBase);
    endDate.setHours(23, 59, 59, 999);

    startDate = new Date(endDate);

    if (period) {
      switch (period) {
        case "daily":
          startDate.setHours(0, 0, 0, 0);
          break;
        case "weekly":
          // Start from 6 days ago (for a 7-day week including today)
          startDate.setDate(endDate.getDate() - 6);
          startDate.setHours(0, 0, 0, 0);
          break;
        case "monthly":
          // Go back to the first day of the current month
          startDate.setDate(1);
          startDate.setHours(0, 0, 0, 0);
          break;
        case "yearly":
          // Go back to January 1st of the current year
          startDate.setMonth(0, 1);
          startDate.setHours(0, 0, 0, 0);
          break;
      }
    }

    // Create the base pipeline
    const pipeline: any = [
      {
        $match: {
          orderStatus: constants.ORDERSTATUS.DELIVERED,
          deliveryPerson: { $exists: true, $ne: null },
          "orderTimeline.deliveryAssignment": {
            $exists: true,
            $ne: [null, ""],
            $type: "string",
          },
          "orderTimeline.deliveryCompletion": {
            $exists: true,
            $ne: [null, ""],
            $type: "string",
          },
        },
      },
    ];

    // Add date filtering if period is specified
    if (period) {
      pipeline.push({
        $addFields: {
          assignmentDate: {
            $dateFromString: {
              dateString: "$orderTimeline.deliveryAssignment",
              onError: null,
            },
          },
          completionDate: {
            $dateFromString: {
              dateString: "$orderTimeline.deliveryCompletion",
              onError: null,
            },
          },
        },
      });

      pipeline.push({
        $match: {
          assignmentDate: { $ne: null, $gte: startDate, $lte: endDate },
          completionDate: { $ne: null },
        },
      });
    } else {
      // Original behavior without period filtering
      pipeline.push({
        $addFields: {
          assignmentDate: {
            $dateFromString: {
              dateString: "$orderTimeline.deliveryAssignment",
              onError: null,
            },
          } as any, // Type assertion to any
          completionDate: {
            $dateFromString: {
              dateString: "$orderTimeline.deliveryCompletion",
              onError: null,
            },
          } as any, // Type assertion to any
        },
      });

      pipeline.push({
        $match: {
          assignmentDate: { $ne: null },
          completionDate: { $ne: null },
        },
      });
    }

    // Rest of the pipeline remains the same
    pipeline.push(
      {
        $addFields: {
          timeTakenMs: {
            $subtract: ["$completionDate", "$assignmentDate"],
          },
        },
      },
      {
        $group: {
          _id: "$deliveryPerson",
          totalDeliveries: { $sum: 1 },
          totalTimeTakenMs: { $sum: "$timeTakenMs" },
          lateDeliveries: {
            $sum: {
              $cond: [{ $gt: ["$timeTakenMs", thresholdMs] }, 1, 0],
            },
          },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "driverDetails",
        },
      },
      { $unwind: "$driverDetails" },
      {
        $project: {
          _id: 0,
          deliveryPerson: "$driverDetails.name",
          image: "$driverDetails.image",
          averageTimeTakenHours: {
            $divide: [
              { $divide: ["$totalTimeTakenMs", 1000 * 60 * 60] },
              "$totalDeliveries",
            ],
          },
          totalDeliveries: 1,
          lateDeliveries: 1,
          onTimePercentage: {
            $multiply: [
              {
                $divide: [
                  { $subtract: ["$totalDeliveries", "$lateDeliveries"] },
                  "$totalDeliveries",
                ],
              },
              100,
            ],
          },
        },
      },
      { $sort: { totalDeliveries: -1 } }
    );

    return this.aggregate(pipeline as any);
  }
);
orderSchema.static("getOrderStatusReport", function () {
  return this.aggregate([
    {
      $group: {
        _id: "$orderStatus",
        totalOrders: { $sum: 1 },
      },
    },
    {
      $group: {
        _id: null,
        total: { $sum: "$totalOrders" },
        statuses: { $push: { status: "$_id", count: "$totalOrders" } },
      },
    },
    { $unwind: "$statuses" },
    {
      $project: {
        _id: 0,
        status: "$statuses.status",
        totalOrders: "$statuses.count",
        percentage: {
          $cond: {
            if: { $ne: ["$total", 0] },
            then: {
              $multiply: [{ $divide: ["$statuses.count", "$total"] }, 100],
            },
            else: 0,
          },
        },
      },
    },
    { $sort: { status: 1 } },
  ]);
});
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1 });
orderSchema.post("save", async (doc, next) => {
  try {
    const user = await User.findById(doc.customer);
    if (!user) {
      return;
    }
    // Check if the order has a coupon
    if (doc.billDetails.coupon && doc.billDetails.coupon.length > 0) {
      const couponIds = Array.isArray(doc.billDetails.coupon)
        ? doc.billDetails.coupon
        : [doc.billDetails.coupon];

      // Validate all coupons
      for (const couponId of couponIds) {
        const coupon = await Coupon.findById(couponId);
        // Initialize usedCoupons array if it doesn't exist
        if (coupon) {
          await User.updateOne(
            { _id: user._id },
            {
              $pull: { collectedCoupons: coupon._id },
              $push: { usedCoupon: coupon._id },
            }
          );
        }
      }
    }
    await User.updateOne({ _id: user._id }, { $push: { orders: doc._id } });
    await user.save();
    next();
  } catch (error) {
    next(error as any);
  }
});
orderSchema.pre("findOneAndUpdate", async function (next) {
  try {
    const query = this.getQuery();
    const oldOrder = await Order.findOne(query);
    // Attach the old document to the query object for access in the post hook
    (this as any)._oldOrder = oldOrder;
    next();
  } catch (error: any) {
    next(error);
  }
});
orderSchema.post("findOneAndUpdate", async function (doc: any) {
  if (!doc) return;

  try {
    // Retrieve the old document stored in the pre hook
    const oldOrder = (this as any)._oldOrder as IOrder;
    console.log(oldOrder, "old");
    if (!oldOrder) {
      return;
    }

    const newStatus = doc.orderStatus;
    const newDeliveryStatus = doc.deliveryStatus;

    // Check if delivery status was changed to CANCELLED
    if (
      newDeliveryStatus === constants.DELIVERYORDERSTATUS.CANCELLED &&
      oldOrder.deliveryStatus !== newDeliveryStatus
    ) {
      // Update user and modify the doc (not oldOrder)
      await User.findByIdAndUpdate(oldOrder.deliveryPerson, {
        $pull: { orders: doc._id },
      });
      doc.orderTimeline.deliveryAssignment = null;
      doc.orderTimeline.outForDelivery = null;
      await doc.save(); // Save changes to the updated document
    }

    // Handle pickup date changes (for inventory reduction on pickup)
    const pickupDateChanged = await handlePickupDateChange(doc, oldOrder);

    // Exit if the order status hasn't changed
    if (oldOrder.orderStatus === newStatus) return;

    // Handle status transitions based on the new status
    switch (newStatus) {
      case constants.ORDERSTATUS.ASSIGNED:
        await handleAssignment(doc, oldOrder, pickupDateChanged);
        break;
      case constants.ORDERSTATUS.CONFIRMED:
        await handleConfirmation(doc, oldOrder);
        break;
      case constants.ORDERSTATUS.DELIVERED:
        await handleDelivery(doc, oldOrder);
        break;
    }
  } catch (error: any) {
    console.error(`Error processing order status update: ${error.message}`);
  }
});

// Helper functions for specific transitions
async function handleAssignment(
  order: IOrder,
  _oldOrder: IOrder,
  pickupDateChanged: boolean = false
) {
  // Only reduce stock if pickup date exists AND it wasn't just changed in this update
  // (if pickup date was just changed, handlePickupDateChange already reduced the stock)
  if (
    order.orderTimeline?.pickUp &&
    order.orderTimeline.pickUp !== null &&
    order.orderTimeline.pickUp !== "" &&
    !pickupDateChanged
  ) {
    console.log(
      "🔄 Processing inventory reduction for assigned order with existing pickup date..."
    );

    for (const item of order.orderedProducts) {
      const product = await Product.findById(item.product);
      if (!product) continue;

      console.log(
        `📦 Reducing stock for product: ${product.name}, quantity: ${item.quantity}`
      );

      // Handle inventory adjustment
      if (
        item.attributes &&
        ((item.attributes.name && item.attributes.value) ||
          (Array.isArray(item.attributes) && item.attributes.length > 0))
      ) {
        await handleAttributeInventory(product, item.attributes, item.quantity);
      } else {
        await handleMainInventory(product, item.quantity);
      }
    }

    console.log("✅ Inventory reduction completed for assigned order");
  }
}

// Add a new function to handle pickup date changes
async function handlePickupDateChange(
  order: IOrder,
  oldOrder: IOrder
): Promise<boolean> {
  // Check if pickup date was added (changed from null/empty to a date)
  const oldPickupDate = oldOrder.orderTimeline?.pickUp;
  const newPickupDate = order.orderTimeline?.pickUp;

  const hadNoPickupDate =
    !oldPickupDate || oldPickupDate === null || oldPickupDate === "";
  const hasPickupDate =
    newPickupDate && newPickupDate !== null && newPickupDate !== "";

  if (hadNoPickupDate && hasPickupDate) {
    console.log("🔄 Processing inventory reduction for new pickup date...");
    console.log(`📅 Pickup date added: ${newPickupDate}`);

    for (const item of order.orderedProducts) {
      const product = await Product.findById(item.product);
      if (!product) continue;

      console.log(
        `📦 Reducing stock for product: ${product.name}, quantity: ${item.quantity}`
      );

      // Handle inventory adjustment
      if (
        item.attributes &&
        ((item.attributes.name && item.attributes.value) ||
          (Array.isArray(item.attributes) && item.attributes.length > 0))
      ) {
        await handleAttributeInventory(product, item.attributes, item.quantity);
      } else {
        await handleMainInventory(product, item.quantity);
      }
    }

    console.log("✅ Inventory reduction completed for pickup date change");
    return true; // Pickup date changed and stock was reduced
  }
  return false; // Pickup date did not change
}

async function handleConfirmation(order: IOrder, oldOrder: IOrder) {
  // Only process first-time confirmation
  if (oldOrder.orderStatus === constants.ORDERSTATUS.CONFIRMED) return;
  if (order.deliveryStatus === constants.DELIVERYORDERSTATUS.CANCELLED) return;
  const user = await User.findById(order.customer);
  if (!user || user.orders.length > 0) return;
  // Handle referral logic
  const referredUser = await User.findById(user.referredBy);
  if (referredUser) {
    const referral = await pointPerReferral.findOne({ isActive: true });
    if (referral) {
      referredUser.loyaltyPoints =
        (referredUser.loyaltyPoints || 0) + referral.point;
      await referredUser.save();
    }
  }
}
async function handleDelivery(order: IOrder, oldOrder: IOrder) {
  if (oldOrder.orderStatus === constants.ORDERSTATUS.DELIVERED) return;

  // Handle cash collection for delivery person
  if (
    order.deliveryPerson &&
    order.transactionDetails?.paymentMethod !== "online"
  ) {
    await User.findByIdAndUpdate(
      order.deliveryPerson,
      {
        $inc: { cashCollected: Math.round(order.totalAmount) },
      },
      { new: true } // Return the updated document
    );
  }

  // Award loyalty points to customer for completed order
  try {
    const { LoyaltyPointCalculationService } = await import(
      "../services/loyaltyPointCalculation.service"
    );

    const loyaltyResult =
      await LoyaltyPointCalculationService.processOrderLoyaltyPoints(
        order,
        order.customer.toString()
      );

    if (loyaltyResult.pointsEarned > 0) {
      console.log(
        `🎉 Awarded ${loyaltyResult.pointsEarned} loyalty points to customer ${order.customer} for order ${order._id}`
      );
    }
  } catch (error) {
    console.error(
      "Error calculating loyalty points for delivered order:",
      error
    );
    // Don't fail the delivery process if loyalty point calculation fails
  }
}
// async function handleDelivery(order: IOrder, oldOrder: IOrder) {
//   if (oldOrder.orderStatus === constants.ORDERSTATUS.DELIVERED) return;
//
//   if (
//       order.deliveryPerson &&
//       order.transactionDetails?.paymentMethod !== "online"
//   ) {
//     // Use $set with $add and $ifNull to handle null/missing fields
//     const user = await User.findById(
//         order.deliveryPerson
//     );
//     if(!user)
//       return
//     if(!user.cashCollected){
//       user.cashCollected = 0;
//     }
//     user.cashCollected += order.totalAmount;
//     console.log(user.cashCollected)
//     await user.save();
//     console.log(user.cashCollected)
//   }
// }

// Inventory helper functions
async function handleAttributeInventory(
  product: IProduct,
  attributes: any,
  fallbackQuantity: number
) {
  // Handle different attribute formats
  let attributeName: string;
  let attributeValue: string;
  let attributeQuantity: number;

  if (
    attributes.name &&
    attributes.value &&
    attributes.quantity !== undefined
  ) {
    // New single object format
    attributeName = Array.isArray(attributes.name)
      ? attributes.name[0]
      : attributes.name;
    attributeValue = Array.isArray(attributes.value)
      ? attributes.value[0]
      : attributes.value;
    attributeQuantity = Array.isArray(attributes.quantity)
      ? attributes.quantity[0]
      : attributes.quantity;
  } else if (Array.isArray(attributes) && attributes.length > 0) {
    // Old array format - use first attribute
    const firstAttr = attributes[0];
    attributeName = Array.isArray(firstAttr.name)
      ? firstAttr.name[0]
      : firstAttr.name;
    attributeValue = Array.isArray(firstAttr.value)
      ? firstAttr.value[0]
      : firstAttr.value;
    attributeQuantity = Array.isArray(firstAttr.quantity)
      ? firstAttr.quantity[0]
      : firstAttr.quantity;
  } else if (Array.isArray(attributes) && attributes.length === 0) {
    // Empty array - this means the product has attributes but none were selected
    // This is likely a data issue where the frontend sent an empty array instead of proper attributes
    // Fall back to main inventory reduction
    console.log(
      `⚠️ Product "${product.name}" has attributes but order has empty attributes array. Falling back to main inventory.`
    );
    await handleMainInventory(product, fallbackQuantity);
    return;
  } else {
    // Unknown format, skip inventory handling
    console.log(
      `❌ Unknown attribute format for product "${product.name}":`,
      typeof attributes,
      attributes
    );
    return;
  }

  const productAttr = product.attributes.find(
    (attr) =>
      attr.name.toLowerCase() === attributeName.toLowerCase() &&
      attr.value === attributeValue
  );

  if (productAttr) {
    // Simply reduce stock by the order quantity
    // Note: This assumes each order's stock reduction is only called once
    productAttr.usedStock += attributeQuantity;
    productAttr.remainingStock -= attributeQuantity;
  } else {
    console.log(
      `❌ No matching attribute found for product "${product.name}": ${attributeName}=${attributeValue}`
    );
    console.log(
      `   Available attributes: ${product.attributes
        .map((attr) => `${attr.name}=${attr.value}`)
        .join(", ")}`
    );
  }

  await product.save();
}

async function handleMainInventory(product: IProduct, quantity: number) {
  // Simply reduce stock by the order quantity
  // Note: This assumes each order's stock reduction is only called once
  product.inventoryDetails.usedStock += quantity;
  product.inventoryDetails.remainingStock -= quantity;
  await product.save();
}

export const Order = mongoose.model<IOrder, OrderModel>(
  constants.DB.ORDER,
  orderSchema
);
