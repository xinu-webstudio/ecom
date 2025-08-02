"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const apollo_server_express_1 = require("apollo-server-express");
const typeDefs = (0, apollo_server_express_1.gql) `
  type PurchaseReward {
    _id: ID!
    isActive: Boolean!
    earned: Earned!
    equivalence: Equivalence!
  }

  type Earned {
    point: Int!
    cash: Float!
  }

  type Equivalence {
    point: Int!
    cash: Float!
  }

  type PointPerReferral {
    _id: ID!
    isActive: Boolean!
    point: Int!
    cash: Float!
  }

  extend type Query {
    getPurchaseRewards: [PurchaseReward]
    getPointPerReferrals: [PointPerReferral]
  }
  
`;
exports.default = typeDefs;
