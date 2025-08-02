"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const apollo_server_express_1 = require("apollo-server-express");
const purchaseSchema = (0, apollo_server_express_1.gql) `
  type Attribute {
    name: String
    price: Float
    quantity: Int
    expiryDate: String
    paidAmount: Float
  }
  type Products{
    product: Product
    quantity: Int
    price: Float,
    paidAmount: Int
    attributes: [Attribute]
    expiryDate: String
  }
  type Purchase {
    _id: ID!
    billNo: String
    products:[Products]
    supplier: Supplier
    discount: Float
    discountType: String
    totalAmount:Float
    paid: Float
    createdAt: String
    updatedAt: String
  }
  extend type Query {
    getPurchase(id: ID!): Purchase
    getAllPurchases: [Purchase!]!
  }
`;
exports.default = purchaseSchema;
