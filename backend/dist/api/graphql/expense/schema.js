"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const apollo_server_express_1 = require("apollo-server-express");
const cartSchema = (0, apollo_server_express_1.gql) `
# Pagination input type
input PaginationInput {
  page: Int = 1
  limit: Int = 10
}

# Pagination info type
type PaginationInfo {
  currentPage: Int!
  totalPages: Int!
  totalItems: Int!
  hasNextPage: Boolean!
  hasPreviousPage: Boolean!
  limit: Int!
}

# Paginated expense response
type PaginatedExpenseResponse {
  data: [Expense!]!
  pagination: PaginationInfo!
}

# Paginated expense category response
type PaginatedExpenseCategoryResponse {
  data: [ExpenseCategory!]!
  pagination: PaginationInfo!
}

type Query {
  getExpense(id: ID!): Expense
  getAllExpenses(page: Int = 1, limit: Int = 10): PaginatedExpenseResponse!
  getAllExpensesCategory(page: Int = 1, limit: Int = 10): PaginatedExpenseCategoryResponse!
  getExpenseCategory(id: ID!): ExpenseCategory
}
  type ExpenseCategory {
    name: String
  }
  type Expense {
    id: ID!
    expenseCategory: String!
    date: String!
    description: String
    amount: Float!
    note: String
    purchaseId: Purchase
  }

`;
exports.default = cartSchema;
