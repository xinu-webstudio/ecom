"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const apollo_server_express_1 = require("apollo-server-express");
const categoryTypeDefs = (0, apollo_server_express_1.gql) `
  type SubCategory {
    _id: ID
    name: String
    description: String
    isActive: Boolean
    images: [String]
  }

  type Category {
    _id: ID
    name: String
    description: String
    isActive: Boolean
    images: [String]
    subCategories: [SubCategory]
    priority: Int
  }

  type Query {
    getCategory(id: ID!): Category
    getAllCategories: [Category!]!
  }
`;
exports.default = categoryTypeDefs;
