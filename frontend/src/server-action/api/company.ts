import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { gql, graphqlClient } from '../utils/GraphQlGateway';
import { ICompany } from '@/(___types)/_type-company';
import { apiClient } from '../utils/ApiGateway';

const fetchComapanyData = gql`
  query GetCompany {
    getCompany {
      _id
      name
      email
      phone
      logo
      bankQr
      activeDiscount
    }
  }
`;

export const useGetComapanyData = () => {
  return useQuery<{
    getCompany: ICompany;
  }>({
    queryKey: ['company'],
    queryFn: () =>
      graphqlClient<{
        getCompany: ICompany;
      }>(fetchComapanyData).then((res) => ({
        getCompany: res.getCompany,
      })),
  });
};

export const useUpdateCompany = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ companyData, id }: { companyData: any; id: string }) => {
      return apiClient.patch(`company/${id}`, companyData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['company'] }); // Proper invalidation
      // toast.success('Company updated successfully');
    },
  });
};
