import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../utils/ApiGateway';
import { gql, graphqlClient } from '../utils/GraphQlGateway';
import { showUniqueToast } from '@/utils/toastUtils';

export const useCreateExpenseCategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (expenseCategoryData: { name: string }) =>
      apiClient.post('expense/category', expenseCategoryData),
    onError: (error: any) => {
      showUniqueToast.error(error);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['banner'] });
      showUniqueToast.success('Expense Category created successfully');
    },
  });
};

const bannerQuery = gql`
  query GetAllBanners {
    getAllBanners {
      _id
      title
      description
      image
      mobImage
      priority
      type
      timer
      locations
      category {
        _id
        name
      }
      brand {
        _id
        name
      }
      product {
        _id
        name
      }
    }
  }
`;

export const useGetBanners = () => {
  return useQuery<{
    getAllBanners: any[];
  }>({
    queryKey: ['banner'],
    queryFn: () =>
      graphqlClient<{
        getAllBanners: any[];
      }>(bannerQuery).then((res) => res),
  });
};

export const useDeleteBanner = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: string }) => apiClient.delete(`banner/${id}`),
    onError: (error: any) => {
      showUniqueToast.error(
        error?.response?.data?.message || 'An error occurred'
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['banner'] });
      showUniqueToast.success('banner deleted successfully');
    },
  });
};

export const useUpdateBanner = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ bannerData, id }: { bannerData: FormData; id: string }) =>
      apiClient.patch(`banner/${id}`, bannerData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }),
    onError: (error: any) => {
      showUniqueToast.error(error);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['banner'] });
      showUniqueToast.success('Banner updated successfully');
    },
  });
};
