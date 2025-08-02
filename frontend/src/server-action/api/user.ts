import {
  useMutation,
  useQuery,
  useQueryClient,
  UseQueryOptions,
} from '@tanstack/react-query';
import { apiClient } from '../utils/ApiGateway';
import { gql, graphqlClient } from '../utils/GraphQlGateway';
import { _User } from '@/(___types)';
import {
  DEFAULT_FIELD_CONFIG,
  executeGraphQLWithPartialData,
  FieldErrorConfig,
} from '../utils/GraphQlErrorHandler';
import { showUniqueToast } from '@/utils/toastUtils';

export interface GetUsersByRoleResponse {
  getUsersByRole: {
    totalCount: number;
    hasMore: boolean;
    currentPage: number;
    totalPages: number;
    users: _User[];
  };
}

export const useCreateuser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userData: FormData) =>
      apiClient.post('signup', userData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }),
    onError: (error) => {
      showUniqueToast.error(error as unknown as string);
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });
};

export const fetchuserByRoleQueryDocument = gql`
  query GetUsersByRole(
    $page: Int!
    $limit: Int!
    $role: String!
    $isVerified: Boolean
  ) {
    getUsersByRole(
      pagination: {
        page: $page
        limit: $limit
        role: $role
        isVerified: $isVerified
      }
    ) {
      totalCount
      hasMore
      currentPage
      totalPages
      users {
        _id
        name
        email
        dob
        gender
        phone
        license
        licenseNumber
        citizenship
        joinDate
        image
        isActive
        referralCode
        lastLogin
        isVerified
        resetPasswordToken
        resetPasswordTokenExpiresAt
        isResetEmailVerified
        verificationToken
        verificationTokenExpiresAt
        loyaltyPoints
        address
        cashCollected
        cashHandover
        billBook
        FCMToken
        orders {
          _id
          orderStatus
          totalAmount
          paymentStatus
        }
        vehicle {
          type
          number
        }
      }
    }
  }
`;

export const useSafeGraphQLQuery = <TData = unknown, TError = unknown>(
  queryKey: any[],
  query: string,
  variables: Record<string, any>,
  config?: Partial<FieldErrorConfig>,
  options?: Omit<UseQueryOptions<TData, TError>, 'queryKey' | 'queryFn'>
) => {
  const fieldConfig = config
    ? { ...DEFAULT_FIELD_CONFIG, ...config }
    : DEFAULT_FIELD_CONFIG;

  return useQuery<TData, TError>({
    queryKey,
    queryFn: async () => {
      const { data, errors, hasFieldErrors } =
        await executeGraphQLWithPartialData<TData>(
          query,
          variables,
          fieldConfig
        );

      if (hasFieldErrors && errors.length > 0) {
        console.log('Query completed with field errors:', errors);

        // Optional: Show showUniqueToast notification
        const errorFieldNames = errors
          .filter((e) => e.path)
          .map((e) => e.path[e.path.length - 1])
          .filter((field, index, arr) => arr.indexOf(field) === index);

        if (errorFieldNames.length > 0) {
          showUniqueToast.info(
            `Some data may show defaults: ${errorFieldNames.join(', ')}`,
            {
              autoClose: 2000,
            }
          );
        }
      }

      return data as TData;
    },
    ...options,
  });
};

export const useFetchuserByRole = (
  page: number,
  limit: number,
  role: string,
  isVerified?: boolean
) => {
  return useSafeGraphQLQuery<GetUsersByRoleResponse>(
    ['user', page, limit, role, isVerified],
    fetchuserByRoleQueryDocument,
    { page, limit, role, isVerified },
    {
      defaultValues: {
        cashCollected: 0,
        cashHandover: 0,
        loyaltyPoints: 0,
      },
      omitFields: ['resetPasswordToken', 'verificationToken'],
    }
  );
};

const GetReferredUsers = gql`
  query GetReferredUsers($page: Int!, $limit: Int!) {
    getReferredUsers(pagination: { page: $page, limit: $limit }) {
      totalCount
      hasMore
      currentPage
      totalPages
      users {
        _id
        name
        referralCode
        loyaltyPoints
        referredUsers {
          _id
        }
      }
    }
  }
`;

export const useFetchUserByReferal = (page: number, limit: number) => {
  return useQuery<{
    getReferredUsers: {
      totalCount: number;
      hasMore: boolean;
      currentPage: number;
      totalPages: number;
      users: _User[];
    };
  }>({
    queryKey: ['user', page, limit],
    queryFn: () =>
      graphqlClient<{
        getReferredUsers: {
          totalCount: number;
          hasMore: boolean;
          currentPage: number;
          totalPages: number;
          users: _User[];
        };
      }>(GetReferredUsers, {
        page,
        limit,
      }).then((res) => {
        return {
          getReferredUsers: res?.getReferredUsers,
        };
      }),
  });
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`profile/${id}`),
    onError: (error: any) => {
      showUniqueToast.error(
        error?.response?.data?.message || 'Failed to delete user'
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
      showUniqueToast.success('User deleted successfully');
    },
  });
};

export const useUpdateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userData }: { userData: any }) =>
      apiClient.patch(`profile/update/`, userData),
    onError: (error: any) => {
      showUniqueToast.error(
        error?.response?.data?.message || 'Failed to update user'
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
      showUniqueToast.success('User updated successfully');
    },
  });
};

export const useUpdateOtherUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userData, userId }: { userData: any; userId: string }) =>
      apiClient.patch(`user/${userId}`, userData),
    onError: (error: any) => {
      showUniqueToast.error(
        error?.response?.data?.message || 'Failed to update user'
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
      showUniqueToast.success('User updated successfully');
    },
  });
};
