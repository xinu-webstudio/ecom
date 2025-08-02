"use strict";
// typeDefs.ts - GraphQL Schema for Purchase Returns
Object.defineProperty(exports, "__esModule", { value: true });
const apollo_server_express_1 = require("apollo-server-express");
const purchaseReturnTypeDefs = (0, apollo_server_express_1.gql) `
  type ReturnedProductAttribute {
    name: String
    price: Float
    refundAmount: Float
    quantity: Float
    value: String
    expiryDate: String
  }

  type ReturnedProduct {
    product: Product
    quantity: Float
    price: Float
    refundAmount: Float
    attributes: [ReturnedProductAttribute]
    expiryDate: String
    reason: String
  }

  type PurchaseReturn {
    id: ID!
    returnNo: String
    originalPurchase: Purchase
    products: [ReturnedProduct]
    supplier: Supplier
    totalRefundAmount: Float
    returnDate: String
    notes: String
    createdAt: String
    updatedAt: String
  }

  extend type Query {
    purchaseReturn(id: ID!): PurchaseReturn
    purchaseReturns(limit: Int, offset: Int): [PurchaseReturn]
    purchaseReturnsByPurchaseId(purchaseId: ID!): [PurchaseReturn]
  }
`;
exports.default = purchaseReturnTypeDefs;
