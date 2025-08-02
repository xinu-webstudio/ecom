import mongoose, { Schema, Types } from "mongoose";
export interface IOrderedProduct {
  quantity: number;
  product: Types.ObjectId;
  attributes: any; // Flexible to handle different formats
}
export interface IOrder {
  _id: mongoose.Types.ObjectId;
  customer: mongoose.Types.ObjectId;
  shippingAddress: {
    fullname: string;
    address: string;
    landmark: string;
    phone: string;
    email: string;
    paymentStatus: string;
  };
  loyaltyPointsToUse: number;
  billingAddress: {
    fullname: string;
    address: string;
    landmark: string;
    phone: string;
    email: string;
  };
  orderedProducts: IOrderedProduct[];
  billDetails: {
    subTotalItemPrice: number;
    shippingCost: number;
    discount: number;
    coupon: Types.ObjectId[];
    appliedDiscounts: {
      discountRule: Types.ObjectId;
      discountAmount: number;
      discountType: string;
      reason: string;
    }[];
    totalDiscountAmount: number;
    couponDiscount?: number;
    totalBill: number;
    loyaltyPointsUsed?: number;
    loyaltyPointsDiscount?: number;
  };
  orderStatus: string;
  totalAmount: number;
  paymentStatus: string;
  orderTimeline: {
    orderCreated: String | null;
    orderConfirmation?: String | null;
    pickUp?: String | null;
    deliveryAssignment?: String | null;
    outForDelivery?: String | null;
    orderHandOver?: String | null;
    deliveryCompletion?: String | null;
    canceled?: {
      by: Schema.Types.ObjectId;
      date: string | null;
      reason: string;
    };
  };
  transactionDetails: {
    image: string;
    transactionId: string;
    payment: number;
    remainingPayment: number;
    paymentMethod: string;
  };
  deliveryStatus: string;
  cancellation: {
    reason: string;
    date: Date | string;
  };
  deliveryPerson?: mongoose.Types.ObjectId;
}
