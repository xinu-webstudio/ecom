import { useQuery } from '@tanstack/react-query';
import { graphqlClient, gql } from '../utils/GraphQlGateway';

const categoryWiseStockReport = gql`
  query GetAllStockReports {
    getAllStockReports {
      categoryWise {
        totalItems
        totalStock
        lowStockItems
        outOfStockItems
        category
      }
    }
  }
`;

// const lowStockWiseReport = gql`
//   query GetAllStockReports {
//     getAllStockReports {
//       productWise {
//         status
//         productName
//         category
//         currentStock
//         minimumStock
//       }
//     }
//   }
// `;

const lowStockWiseReport = gql`
  query GetLowStockProducts {
    getLowStockProducts {
      _id
      name
      status
      inventoryDetails {
        reorderPoint
        remainingStock
        totalStock
        usedStock
        attributeDetails {
          quantity
          remainingStock
          totalStock
          usedStock
        }
      }
    }
  }
`;

// categorywise stock report
export const useCategoryWiseStockReport = () => {
  return useQuery({
    queryKey: [categoryWiseStockReport],
    queryFn: async () => {
      const res = await graphqlClient<{ getAllStockReports: any }>(
        categoryWiseStockReport
      );
      return res.getAllStockReports;
    },
  });
};

export const useLowStockWiseReport = () => {
  return useQuery({
    queryKey: [lowStockWiseReport],
    queryFn: async () => {
      const res = await graphqlClient<{ getLowStockProducts: any }>(
        lowStockWiseReport
      );
      return res.getLowStockProducts;
    },
  });
};
