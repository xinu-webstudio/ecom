"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const apollo_server_express_1 = require("apollo-server-express");
const discountGraphSchema = (0, apollo_server_express_1.gql) `
  type DiscountConditions {
    minOrderValue: Float
    maxOrderValue: Float
    orderCount: Int
    categories: [ID]
    products: [ID]
    userRoles: [String]
    newUsersOnly: Boolean
  }

  type DiscountLimitations {
    maxUsagePerUser: Int
    maxTotalUsage: Int
    currentUsage: Int
    maxDiscountAmount: Float
  }

  type DiscountValidity {
    startDate: String
    endDate: String
    isActive: Boolean
  }

  type DiscountRule {
    _id: ID!
    name: String!
    description: String
    type: String!
    discountType: String!
    discountValue: Float!
    conditions: DiscountConditions
    limitations: DiscountLimitations
    validity: DiscountValidity!
    priority: Int!
    createdBy: User
    createdAt: String!
    updatedAt: String!
  }

  type OrderDiscount {
    _id: ID!
    order: Order
    discountRule: DiscountRule
    discountType: String!
    discountValue: Float!
    calculatedDiscount: Float!
    originalAmount: Float!
    finalAmount: Float!
    appliedAt: String!
  }

  type ApplicableDiscount {
    rule: DiscountRule!
    calculatedDiscount: Float!
    reason: String!
  }

  type DiscountCalculationResult {
    applicableDiscounts: [ApplicableDiscount!]!
    bestDiscount: ApplicableDiscount
    totalOriginalAmount: Float!
    totalDiscountAmount: Float!
    finalAmount: Float!
  }

  type DiscountRulesResponse {
    discountRules: [DiscountRule!]!
    totalCount: Int!
    currentPage: Int!
    totalPages: Int!
    hasMore: Boolean!
  }

  type DiscountStats {
    totalRules: Int!
    activeRules: Int!
    inactiveRules: Int!
    totalDiscountsApplied: Int!
    totalDiscountAmount: Float!
  }

  type OrderDiscountSummary {
    discounts: [OrderDiscount!]!
    totalDiscount: Float!
    discountCount: Int!
  }

  input DiscountConditionsInput {
    minOrderValue: Float
    maxOrderValue: Float
    orderCount: Int
    categories: [ID]
    products: [ID]
    userRoles: [String]
    newUsersOnly: Boolean
  }

  input DiscountLimitationsInput {
    maxUsagePerUser: Int
    maxTotalUsage: Int
    currentUsage: Int
    maxDiscountAmount: Float
  }

  input DiscountValidityInput {
    startDate: String!
    endDate: String
    isActive: Boolean
  }



  input DiscountRulesFilterInput {
    page: Int
    limit: Int
    type: String
    isActive: Boolean
    search: String
  }

  input CalculateDiscountInput {
    userId: ID!
    orderValue: Float!
    categories: [ID]
    products: [ID]
  }

  extend type Query {
    getDiscountRules(filter: DiscountRulesFilterInput): DiscountRulesResponse!
    getDiscountRule(id: ID!): DiscountRule
    calculateDiscount(input: CalculateDiscountInput!): DiscountCalculationResult!
    getOrderDiscounts(orderId: ID!): OrderDiscountSummary!
    getDiscountStats: DiscountStats!
  }
`;
exports.default = discountGraphSchema;
