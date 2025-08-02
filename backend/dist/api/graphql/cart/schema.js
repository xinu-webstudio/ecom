"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const apollo_server_express_1 = require("apollo-server-express");
const cartSchema = (0, apollo_server_express_1.gql) `
  type CartProduct {
    quantity: Int
    product: Product
    variant: String
    price: Int
  }

  type Cart {
    _id: ID!
    products: [CartProduct!]
    user: User
    deliveryCharge: Int
  }

  extend type Query {
    getAllCarts: [Cart!]
    getCartById(id: ID!): Cart
    getByUserId(id: ID!): Cart
  }
`;
exports.default = cartSchema;
