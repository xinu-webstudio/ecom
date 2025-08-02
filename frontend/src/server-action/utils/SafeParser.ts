import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import { _User } from '@/(___types)';
import {
  DEFAULT_FIELD_CONFIG,
  executeGraphQLWithPartialData,
  FieldErrorConfig,
} from './GraphQlErrorHandler';
import { showUniqueToast } from '@/utils/toastUtils';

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
