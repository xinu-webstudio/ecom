"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const apollo_server_express_1 = require("apollo-server-express");
const typeDefs = (0, apollo_server_express_1.gql) `
  type RecentTransaction {
    id: ID!
    date: DateTime
    amount: Float
    paymentStatus: String
    paymentMethod: String
    customerName: String
  }
  type CategorySales {
    categoryName: String!
    totalSales: Float!
    totalQuantity: Int!
  }

  type TimePeriodSales {
    weeklySales: [CategorySales!]!
    monthlySales: [CategorySales!]!
    yearlySales: [CategorySales!]!
  }

  type SalesFilter {
    startDate: String
    endDate: String
    categoryId: ID
  }

  input DateRangeInput {
    startDate: String!
    endDate: String!
  }
  type WeeklySale {
    date: String
    totalSales: Float
    orderCount: Int
  }

  type TopProduct {
    productName: String
    totalQuantity: Int
    totalOrders: Int
    image: [String]
  }
  type CustomerDetail {
    name: String!
    email: String!
    phone: String
    address: String
  }
  type DailyCustomer {
    date: String!
    dayOfWeek: String!
    newCustomers: Int!
  }

  type CustomerGrowthMetrics {
    totalCustomers: Int!
    newCustomers: Int!
    activeCustomers: Int!
    verifiedCustomers: Int!
  }
  type dailyOrders {
    _id: String
    totalOrders: Float
    totalAmount: Float
    date: String
    dayOfWeek: String
  }
  type topCustomers {
    _id: String
    customerName: String
    totalAmount: Float
    totalOrders: Float
    images: String
    loyaltyPoints: Float
  }
  type topDrivers {
    _id: String
    driverName: String
    phone: String
    images: String
    totalAmountDelivered: String
    totalOrdersDelivered: String
  }
  type OrderAnalytics {
    totalOrders: Int
    profit: Float
    weeklyProfit: Float
    recentTransactions: [RecentTransaction!]
    weeklySales: [WeeklySale!]
    topProducts: [TopProduct!]
    dailyCustomer: [DailyCustomer]
    dailyOrder: [dailyOrders]
    topCustomers: [topCustomers]
    topDrivers: [topDrivers]
  }

  extend type Query {
    getOrderAnalytics: OrderAnalytics!
    getLowStockProducts: [Product]
    getAllSalesStats: TimePeriodSales!
    getSalesByDateRange(dateRange: DateRangeInput!): [CategorySales!]!
  }

  scalar DateTime
`;
exports.default = typeDefs;
