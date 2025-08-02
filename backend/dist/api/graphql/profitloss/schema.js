"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const apollo_server_express_1 = require("apollo-server-express");
const schema = (0, apollo_server_express_1.gql) `
  type FinancialMetrics {
    grossSales: Float
    goodsReturn: Float
    discounts: Float
    badDebts: Float
    cogs: Float
    incomeFromRevenue: Float
    expenseSummary: [ExpenseSummary]
    totalExpenses: Float
  }
  type ExpenseSummary {
    category: String
    amount: Float
  }
  type Query {
    getProfitLoss: FinancialMetrics
  }
`;
exports.default = schema;
