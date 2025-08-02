"use strict";
// import mongoose, { Document, Schema } from "mongoose";
// import constants from "../constants";
//  // Reusing from Order schema
//
// export enum PaymentMethod {
//   CREDIT_CARD = "CREDIT_CARD",
//   DEBIT_CARD = "DEBIT_CARD",
//   BANK_TRANSFER = "BANK_TRANSFER",
//   DIGITAL_WALLET = "DIGITAL_WALLET",
//   CASH_ON_DELIVERY = "CASH_ON_DELIVERY",
// }
//
// export interface IPayment {
//   order: mongoose.Types.ObjectId;
//   paymentMethod: PaymentMethod;
//   transactionId: string;
//   amount: number;
//   status: string;
// }
//
// export interface IPaymentDocument extends IPayment, Document {
//   createdAt: Date;
//   updatedAt: Date;
// }
//
// const paymentSchema = new Schema<IPaymentDocument>(
//   {
//     order: {
//       type: Schema.Types.ObjectId,
//       ref: "Order",
//       required: true,
//     },
//     paymentMethod: {
//       type: String,
//       enum: Object.values(PaymentMethod),
//       required: true,
//     },
//     transactionId: {
//       type: String,
//       unique: true,
//       required: true,
//       trim: true,
//     },
//     amount: {
//       type: Number,
//       required: true,
//       min: 0,
//       validate: {
//         validator: Number.isInteger,
//         message: "Amount must be an integer (in cents)",
//       },
//     },
//     status: {
//       type: String,
//       enum: Object.values(constants.PAYEMENTSTATUS),
//       default: constants.PAYEMENTSTATUS.PENDING,
//     },
//   },
//   {
//     timestamps: true,
//     toJSON: {
//       transform: function (doc, ret) {
//         // Convert cent amount to dollars for JSON responses
//         if (ret.amount !== undefined) {
//           ret.amount = (ret.amount / 100).toFixed(2);
//         }
//         return ret;
//       },
//     },
//   }
// );
//
// // Add indexes for common queries
// paymentSchema.index({ order: 1 });
// paymentSchema.index({ transactionId: 1 });
// paymentSchema.index({ status: 1 });
// paymentSchema.index({ createdAt: -1 });
//
// // Validate payment amount against order amount
// paymentSchema.pre("save", async function (next) {
//   if (this.isNew) {
//     try {
//       const Order = mongoose.model("Order");
//       const order = await Order.findById(this.order);
//       if (!order) {
//         return next(new Error("Referenced order not found"));
//       }
//       if (this.amount !== order.totalAmount) {
//         return next(new Error("Payment amount must match order total amount"));
//       }
//     } catch (error: any) {
//       return next(error);
//     }
//   }
//   next();
// });
//
// export const Payment = mongoose.model<IPaymentDocument>(
//   "Payment",
//   paymentSchema
// );
