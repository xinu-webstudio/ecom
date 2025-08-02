"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// userTypes.ts
const apollo_server_express_1 = require("apollo-server-express");
const userTypeDefs = (0, apollo_server_express_1.gql) `
  enum GenderType {
    male
    female
    nonBinary
    other
    preferNotToSay
  }

  type Vehicle {
    type: String!
    number: String!
    model: String!
    images: [String]
  }

  type Address {
    streetAddress: String
    city: String
    state: String
    postalCode: String
    isDefault: Boolean
    addressType: String
  }

  type User {
    _id: ID
    name: String!
    email: String!
    dob: String
    gender: GenderType
    phone: String
    license: String
    licenseNumber: String
    citizenship: [String]
    vehicle: Vehicle
    joinDate: String!
    image: String
    cashCollected:Int
    cashHandover:Int
    isActive: Boolean!
    referralCode: String
    role: String!
    lastLogin: String
    isVerified: Boolean!
    resetPasswordToken: String
    resetPasswordTokenExpiresAt: String
    isResetEmailVerified: Boolean!
    verificationToken: String
    verificationTokenExpiresAt: String
    loyaltyPoints: Int
    usedCoupons: [Coupon]
    collectedCoupons: [Coupon]
    address: String
    addresses: [Address]
    orders: [Order]
    reviews: [Review]!
    referredBy: User
    billBook: [String]
    referredUsers: [User]!
    deletedAt: String
    FCMToken:String
  }

  type UserPaginationResult {
    users: [User!]!
    totalCount: Int!
    hasMore: Boolean!
    currentPage: Int
    totalPages: Int
  }

  input UserPaginationInput {
    page: Int = 1
    limit: Int = 10
  }
  input RoleInput {
    page: Int = 1
    limit: Int = 10
    role: String!
    isActive: Boolean
    isVerified: Boolean
  }
  extend type Query {
    getUser(id: String!): User
    getAllUsers(pagination: UserPaginationInput): UserPaginationResult!
    getUsersByRole(pagination: RoleInput!): UserPaginationResult
    getDriverByStatus(pagination: RoleInput!): UserPaginationResult
    getReferredUsers(pagination: UserPaginationInput): UserPaginationResult
  }
`;
exports.default = userTypeDefs;
