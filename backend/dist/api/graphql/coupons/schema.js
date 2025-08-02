"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const apollo_server_express_1 = require("apollo-server-express");
const couponSchema = (0, apollo_server_express_1.gql) `
type Coupon {
  _id: ID
  couponCode: String
  couponType: String
  value: Float
  minPurchase: Float
  maxUsage: Int
  perUserLimit: Int
  expiresOn: String
  status: String
  productRestrictions: [String]
  createdAt: String
  updatedAt: String
}

type Query
  {
getCoupon(id: ID!): Coupon
  getCoupons: [Coupon]
  }`;
exports.default = couponSchema;
