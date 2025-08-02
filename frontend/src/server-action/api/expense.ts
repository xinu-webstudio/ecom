import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../utils/ApiGateway';
import { IExpense, InputIExpese } from '@/(___types)/_type-expense';
import { gql, graphqlClient } from '../utils/GraphQlGateway';
import { showUniqueToast } from '@/utils/toastUtils';

export const useCreateExpense = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (expenseData: InputIExpese) =>
      apiClient.post('expense', expenseData),
    onError: (error: any) => {
      showUniqueToast.error(error);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expense'] });
    },
  });
};

const expenseQueryDocument = gql`
  query GetAllExpenses($page: Int, $limit: Int) {
    getAllExpenses(page: $page, limit: $limit) {
      data {
        id
        expenseCategory
        date
        description
        amount
        note
        purchaseId {
          _id
          totalAmount
          paid
        }
      }
      pagination {
        currentPage
        totalPages
        totalItems
        hasNextPage
        hasPreviousPage
        limit
      }
    }
  }
`;

export const useGetExpenses = (page: number, limit: number) => {
  return useQuery({
    queryKey: ['expense', page, limit],
    queryFn: () =>
      graphqlClient<{
        getAllExpenses: {
          data: IExpense[];
          pagination: {
            currentPage: number;
            totalPages: number;
            totalItems: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
            limit: number;
          };
        };
      }>(expenseQueryDocument, { page, limit }).then((res) => res),
  });
};

export const useUpdateExpense = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (updatedExpense: { id: string; [key: string]: any }) =>
      apiClient.patch(`expense/${updatedExpense.id}`, updatedExpense),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expense'] });
      showUniqueToast.success('Expense updated!');
    },
    onError: () => {
      showUniqueToast.error('Failed to update expense');
    },
  });
};

export const useDeleteExpense = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id }: { id: string }) => apiClient.delete(`expense/${id}`),
    onError: (error: any) => {
      showUniqueToast.error(
        error?.response?.data?.message || 'Failed to delete expense'
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expense'] });
      showUniqueToast.success('Expense deleted successfully');
    },
  });
};
