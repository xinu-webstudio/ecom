import { Order } from "../../models/order.model";
import { Product } from "../../models/product.model";

// Define types for report data
type Period = 'daily' | 'weekly' | 'monthly' | undefined;

interface SalesReportArgs {
  period?: Period;
  date?: string;
}

interface DeliveryReportArgs {
  lateThresholdHours?: number;
}

interface CategorySalesReport {
  category: string;
  totalOrders: number;
  totalRevenue: number;
  percentageShare: number;
}

interface BrandSalesReport {
  brand: string;
  totalOrders: number;
  totalRevenue: number;
  percentageShare: number;
}

interface ProductSalesReport {
  category: string;
  brand: string;
  product: string;
  unitsSold: number;
  totalRevenue: number;
}

interface SalesReportResponse {
  categoryWise: CategorySalesReport[];
  brandWise: BrandSalesReport[];
  productWise: ProductSalesReport[];
  period: string;
  date: string | null;
}

interface StockReportResponse {
  categoryWise: any[];
  productWise: any[];
}

const resolvers = {
  Query: {
    getAllSalesReports: async (_: any, args: SalesReportArgs): Promise<SalesReportResponse> => {
      const { period, date } = args;

      // Convert string date to Date object if provided
      const dateObj = date ? new Date(date) : undefined;

      const categoryWise = await Order.getCategoryWiseSalesReport(period, dateObj);
      const brandWise = await Order.getBrandWiseSalesReport(period, dateObj);
      const productWise = await Order.getProductWiseSalesReport(period, dateObj);

      return {
        categoryWise,
        brandWise,
        productWise,
        period: period || 'all-time', // Include the period in response for reference
        date: dateObj ? dateObj.toISOString().split('T')[0] : null,
      };
    },

    // Get sales report for specific period
    getSalesReportByPeriod: async (_: any, args: Required<Pick<SalesReportArgs, 'period'>> & Omit<SalesReportArgs, 'period'>): Promise<SalesReportResponse> => {
      const { period, date } = args;

      if (!period) {
        throw new Error("Period parameter is required ('daily', 'weekly', or 'monthly')");
      }

      // Convert string date to Date object if provided
      const dateObj = date ? new Date(date) : undefined;

      const categoryWise = await Order.getCategoryWiseSalesReport(period, dateObj);
      const brandWise = await Order.getBrandWiseSalesReport(period, dateObj);
      const productWise = await Order.getProductWiseSalesReport(period, dateObj);

      return {
        categoryWise,
        brandWise,
        productWise,
        period,
        date: dateObj ? dateObj.toISOString().split('T')[0] : null,
      };
    },

    getAllDeliveryReports: async (_: any, args: DeliveryReportArgs = {}): Promise<any[]> => {
      const { lateThresholdHours = 48 } = args;
      return Order.getDeliveryPerformanceReport(lateThresholdHours);
    },

    getAllOrderStatusReport: async (): Promise<any[]> => {
      return Order.getOrderStatusReport();
    },

    getAllStockReports: async (): Promise<StockReportResponse> => {
      const productWise = await Product.getProductInventoryReport();
      const categoryWise = await Product.getCategoryInventoryReport();
      return {
        categoryWise,
        productWise,
      };
    },
  },
};

export default resolvers;