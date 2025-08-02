import { useQuery } from '@tanstack/react-query';
import { graphqlClient, gql } from '../utils/GraphQlGateway';

const orderSatusSummary = gql`
  query GetAllOrderStatusReport {
    getAllOrderStatusReport {
      status
      totalOrders
      percentage
    }
  }
`;

const topOrderProduct = gql`
  query GetOrderAnalytics {
    getOrderAnalytics {
      topProducts {
        productName
        totalQuantity
        totalOrders
        image
      }
    }
  }
`;

// order status summary
export const useOrderStatusSummary = () => {
  return useQuery({
    queryKey: [orderSatusSummary],
    queryFn: async () => {
      const res = await graphqlClient<{ getAllOrderStatusReport: any }>(
        orderSatusSummary
      );
      return res.getAllOrderStatusReport;
    },
  });
};

export const useTopOrderedProduct = () => {
  return useQuery({
    queryKey: [topOrderProduct],
    queryFn: async () => {
      const res = await graphqlClient<{ getOrderAnalytics: any }>(
        topOrderProduct
      );
      return res.getOrderAnalytics;
    },
  });
};
