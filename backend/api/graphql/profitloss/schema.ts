import { gql } from "apollo-server-express";
const schema = gql`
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
export default schema;
