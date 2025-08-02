import { useQuery } from '@tanstack/react-query';
import { graphqlClient, gql } from '../utils/GraphQlGateway';

const productWiseSalesReport = gql`
  query GetAllSalesReports($period: String) {
    getAllSalesReports(period: $period) {
      productWise {
        unitsSold
        totalRevenue
        category
        brand
        product
      }
    }
  }
`;

const categoryWiseSalesReport = gql`
  query GetAllSalesReports($period: String) {
    getAllSalesReports(period: $period) {
      categoryWise {
        category
        totalOrders
        totalRevenue
        percentageShare
      }
    }
  }
`;

const brandWiseSalesReport = gql`
  query GetAllSalesReports($period: String) {
    getAllSalesReports(period: $period) {
      brandWise {
        brand
        totalOrders
        totalRevenue
        percentageShare
      }
    }
  }
`;
// productwise sales report
export const useProductWiseSalesReport = (period?: string) => {
  return useQuery({
    queryKey: ['productWiseSalesReport', period],
    queryFn: async () => {
      const res = await graphqlClient<{ getAllSalesReports: any }>(
        productWiseSalesReport,
        {
          period,
        }
      );
      return res.getAllSalesReports;
    },
  });
};

//categorywise sales report
export const useCategoryWiseSalesReport = (period?: string) => {
  return useQuery({
    queryKey: [categoryWiseSalesReport, period],
    queryFn: async () => {
      const res = await graphqlClient<{ getAllSalesReports: any }>(
        categoryWiseSalesReport,
        {
          period,
        }
      );
      return res.getAllSalesReports;
    },
  });
};

// brandwise sales report
export const useBrandWiseSalesReport = (period?: string) => {
  return useQuery({
    queryKey: [brandWiseSalesReport, period],
    queryFn: async () => {
      const res = await graphqlClient<{ getAllSalesReports: any }>(
        brandWiseSalesReport,
        {
          period,
        }
      );
      return res.getAllSalesReports;
    },
  });
};
