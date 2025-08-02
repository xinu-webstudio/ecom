import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../utils/ApiGateway';
import { showUniqueToast } from '@/utils/toastUtils';
import { gql } from 'graphql-request';
import { graphqlClient } from '../utils/GraphQlGateway';

const useGetAllReturnPurchase = () => gql`
  query PurchaseReturns {
    purchaseReturns {
      id
      returnNo
      totalRefundAmount
      returnDate
      notes
      createdAt
      updatedAt
      products {
        quantity
        price
        refundAmount
        expiryDate
        reason
        attributes {
          name
          price
          refundAmount
          quantity
          value
          expiryDate
        }
        product {
          name
          _id
        }
      }
      originalPurchase {
        _id
        billNo
        discount
        discountType
        totalAmount
        paid
        createdAt
        updatedAt
        products {
          quantity
          price
          paidAmount
          expiryDate
        }
      }
      supplier {
        _id
        name
      }
    }
  }
`;

export const useGetAllPurchaseReturn = () => {
  return useQuery<{
    purchaseReturns: any[];
  }>({
    queryKey: ['purchase-return'],
    queryFn: () =>
      graphqlClient<{
        purchaseReturns: any[];
      }>(useGetAllReturnPurchase()).then((res) => res),
  });
};

export const useCreatePurchaseReturn = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (purchaseData: any) =>
      apiClient.post('purchase-return', purchaseData),

    onError: (error: any) => {
      showUniqueToast.error(
        error?.response?.data?.message || 'An error occurred'
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['purchase-return'] });
      showUniqueToast.success('Purchase return created successfully');
    },
  });
};

export const useDeletePurchaseReturn = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id }: { id: string }) =>
      apiClient.delete(`purchase-return/${id}`),

    onError: (error: any) => {
      showUniqueToast.error(
        error?.response?.data?.message || 'Failed to delete Purchase return'
      );
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['purchase-return'] });
      showUniqueToast.success('Purchase return deleted successfully');
    },
  });
};

const GET_PURCHASE_RETURNABLE_QUANTITIES = (purchaseId: string) => gql`
  query GetPurchaseReturnableQuantities($purchaseId: ID!) {
    getPurchaseReturnableQuantities(purchaseId: $purchaseId) {
      purchaseId
      billNo
      products {
        productId
        productName
        originalQuantity
        totalReturned
        remainingReturnable
        attributes {
          name
          value
          originalQuantity
          totalReturned
          remainingReturnable
        }
      }
    }
  }
`;

export const useGetPurchaseReturnableQuantities = (purchaseId: string) => {
  return useQuery({
    queryKey: ['purchase-returnable-quantities', purchaseId],
    queryFn: () =>
      graphqlClient(GET_PURCHASE_RETURNABLE_QUANTITIES(purchaseId), { purchaseId }),
    enabled: !!purchaseId,
  });
};
