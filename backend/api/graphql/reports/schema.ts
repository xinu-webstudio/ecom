import { gql } from "apollo-server-express";

const typeDefs = gql`
  type ProductWise {
    unitsSold: Int
    totalRevenue: Float
    category: String
    brand: String
    product: String
  }

  type BrandWise {
    brand: String
    totalOrders: Int
    totalRevenue: Float
    percentageShare: Float
  }

  type CategoryWise {
    category: String
    totalOrders: Int
    totalRevenue: Float
    percentageShare: Float
  }

  type SalesReport {
    categoryWise: [CategoryWise]
    brandWise: [BrandWise]
    productWise: [ProductWise]
    period: String
    date: String
  }

  type OrderStatusReport {
    status: String
    totalOrders: Int
    percentage: Float
  }

  type DeliveryReport {
    totalDeliveries: Int
    lateDeliveries: Int
    deliveryPerson: String
    image: String
    onTimePercentage: Float
    averageTimeTakenHours: Float
  }

  type CategoryStock {
    totalItems: Int
    totalStock: Int
    lowStockItems: Int
    outOfStockItems: Int
    category: String
  }

  type ProductStock {
    status: String
    productName: String
    category: String
    currentStock: Int
    minimumStock: Int
  }

  type StockReport {
    categoryWise: [CategoryStock]
    productWise: [ProductStock]
  }

  extend type Query {
    getAllSalesReports(period: String, date: String): SalesReport
    getSalesReportByPeriod(period: String!, date: String): SalesReport
    getAllOrderStatusReport: [OrderStatusReport]
    getAllDeliveryReports(lateThresholdHours: Int, period: String, date: String): [DeliveryReport]
    getAllStockReports: StockReport
  }
`;

export default typeDefs;