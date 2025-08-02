"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const apollo_server_express_1 = require("apollo-server-express");
const pointTransactionSchema = (0, apollo_server_express_1.gql) `
  enum PointTransactionType {
    EARNED
    REDEEMED
    EXPIRED
    ADJUSTED
    REFUNDED
  }

  enum PointTransactionSource {
    ORDER
    REFERRAL
    MANUAL
    REDEMPTION
    EXPIRATION
    REFUND
    SYSTEM
  }

  type PointTransactionSourceInfo {
    type: PointTransactionSource!
    id: ID
  }

  type PointTransaction {
    _id: ID!
    user: User!
    transactionType: PointTransactionType!
    points: Int!
    source: PointTransactionSourceInfo!
    description: String!
    balanceAfter: Int!
    metadata: String
    createdAt: String!
    updatedAt: String!
  }

  type PointTransactionSummary {
    transactionType: PointTransactionType!
    totalPoints: Int!
    count: Int!
    lastTransaction: String!
  }

  type PointHistoryResponse {
    transactions: [PointTransaction!]!
    pagination: PaginationInfo!
  }

  type PaginationInfo {
    limit: Int!
    offset: Int!
    total: Int!
  }

  type PointSummaryResponse {
    summary: [PointTransactionSummary!]!
    userId: ID!
  }

  type PointBalanceResponse {
    userId: ID!
    balance: Int!
  }

  input PointHistoryInput {
    userId: ID
    limit: Int = 50
    offset: Int = 0
    transactionType: PointTransactionType
    startDate: String
    endDate: String
  }

  # Point Usage Suggestions Types
  input PointUsageInput {
    orderAmount: Float!
    userId: ID
  }

  type PointUsageSuggestion {
    points: Int!
    discount: Float!
    description: String!
  }

  type PointUsageResponse {
    canUsePoints: Boolean!
    maxPoints: Int!
    maxDiscount: Float!
    suggestions: [PointUsageSuggestion!]!
  }

  extend type Query {
    getUserPointHistory(input: PointHistoryInput!): PointHistoryResponse!
    getUserPointSummary(userId: ID): PointSummaryResponse!
    getUserPointsBalance(userId: ID): PointBalanceResponse!
    getPointUsageSuggestions(input: PointUsageInput!): PointUsageResponse!
  }
`;
exports.default = pointTransactionSchema;
