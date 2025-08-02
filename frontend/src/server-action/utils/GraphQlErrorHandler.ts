import { ClientError } from 'graphql-request';
import { graphqlClient } from './GraphQlGateway';
import { useQuery } from '@tanstack/react-query';
import { _User } from '@/(___types)';
import { fetchuserByRoleQueryDocument } from '../api/user';
import { toast } from 'react-toastify';

// Configuration for field error handling
export interface FieldErrorConfig {
  // Fields to replace with default values when they error
  defaultValues: Record<string, any>;
  // Fields to completely omit when they error
  omitFields: string[];
  // Custom field transformers
  fieldTransformers: Record<string, (value: any) => any>;
}

const DEFAULT_FIELD_CONFIG: FieldErrorConfig = {
  defaultValues: {
    cashCollected: 0,
    cashHandover: 0,
    loyaltyPoints: 0,
    totalAmount: 0,
  },
  omitFields: [
    'resetPasswordToken',
    'resetPasswordTokenExpiresAt',
    'verificationToken',
    'verificationTokenExpiresAt',
  ],
  fieldTransformers: {
    phone: (value: any) => value || 'N/A',
    lastLogin: (value: any) => value || null,
  },
};

const executeGraphQLWithPartialData = async <T>(
  query: string,
  variables: Record<string, any>,
  config: FieldErrorConfig = DEFAULT_FIELD_CONFIG
): Promise<{ data: T | null; errors: any[]; hasFieldErrors: boolean }> => {
  try {
    const result = await graphqlClient<T>(query, variables);
    return { data: result, errors: [], hasFieldErrors: false };
  } catch (error: any) {
    console.log('GraphQL Error:', error);

    // Handle ClientError from graphql-request
    if (error instanceof ClientError) {
      const response = error.response;
      console.log('ClientError response:', response);

      // Check if we have partial data in the response
      if (response.data && response.errors) {
        console.warn('GraphQL partial error:', response.errors);

        // Clean up the partial data
        const cleanedData = cleanupErrorData(
          response.data,
          response.errors,
          config
        );
        return {
          data: cleanedData as T,
          errors: response.errors || [],
          hasFieldErrors: true,
        };
      }

      // If we have data but no errors array, still return the data
      if (response.data) {
        console.log('GraphQL response has data but no errors array');
        return {
          data: response.data as T,
          errors: [],
          hasFieldErrors: false,
        };
      }
    }

    // Check for the structure you mentioned: {data, errors, extensions, headers, status}
    if (error?.data && error?.errors) {
      console.warn('GraphQL error with custom structure:', error.errors);

      const cleanedData = cleanupErrorData(error.data, error.errors, config);
      return {
        data: cleanedData as T,
        errors: error.errors || [],
        hasFieldErrors: true,
      };
    }

    // If no partial data available, throw the error
    throw error;
  }
};

const cleanupErrorData = (
  data: any,
  errors: any[],
  config: FieldErrorConfig
): any => {
  if (!data || !errors) return data;

  // Get field paths that had errors
  const errorFieldPaths = new Set<string>();
  errors.forEach((error) => {
    if (error.path) {
      const pathString = error.path.join('.');
      errorFieldPaths.add(pathString);

      // Also add individual field names for easier matching
      error.path.forEach((segment: string) => {
        if (typeof segment === 'string') {
          errorFieldPaths.add(segment);
        }
      });
    }
  });

  console.log('Error field paths:', Array.from(errorFieldPaths));
  return deepCleanObject(data, errorFieldPaths, config);
};

const deepCleanObject = (
  obj: any,
  errorFields: Set<string>,
  config: FieldErrorConfig,
  currentPath: string = ''
): any => {
  if (obj === null || obj === undefined) return obj;

  if (Array.isArray(obj)) {
    return obj.map((item, index) =>
      deepCleanObject(item, errorFields, config, `${currentPath}[${index}]`)
    );
  }

  if (typeof obj === 'object') {
    const cleaned: any = {};

    for (const [key, value] of Object.entries(obj)) {
      const fieldPath = currentPath ? `${currentPath}.${key}` : key;
      const isErrorField = errorFields.has(key) || errorFields.has(fieldPath);

      // Skip omitted fields if they have errors
      if (isErrorField && config.omitFields.includes(key)) {
        console.log(`Omitting error field: ${key}`);
        continue;
      }

      // Replace with default value if field has error
      if (isErrorField && key in config.defaultValues) {
        console.log(
          `Replacing error field ${key} with default value:`,
          config.defaultValues[key]
        );
        cleaned[key] = config.defaultValues[key];
        continue;
      }

      // Apply custom transformer if available
      if (key in config.fieldTransformers) {
        cleaned[key] = config.fieldTransformers[key](value);
        continue;
      }

      // Recursively clean nested objects
      if (typeof value === 'object') {
        cleaned[key] = deepCleanObject(value, errorFields, config, fieldPath);
      } else {
        cleaned[key] = value;
      }
    }

    return cleaned;
  }

  return obj;
};

// Updated query hook
export const useFetchuserByRoleWithCleanup = (
  page: number,
  limit: number,
  role: string,
  isVerified?: boolean,
  customConfig?: Partial<FieldErrorConfig>
) => {
  const config = customConfig
    ? { ...DEFAULT_FIELD_CONFIG, ...customConfig }
    : DEFAULT_FIELD_CONFIG;

  return useQuery<{
    getUsersByRole: {
      totalCount: number;
      hasMore: boolean;
      currentPage: number;
      totalPages: number;
      users: _User[];
    };
  }>({
    queryKey: ['user', page, limit, role, isVerified],
    queryFn: async () => {
      const { data, errors, hasFieldErrors } =
        await executeGraphQLWithPartialData<{
          getUsersByRole: {
            totalCount: number;
            hasMore: boolean;
            currentPage: number;
            totalPages: number;
            users: _User[];
          };
        }>(
          fetchuserByRoleQueryDocument,
          {
            page,
            limit,
            role,
            isVerified,
          },
          config
        );

      if (hasFieldErrors && errors.length > 0) {
        const errorFields = errors
          .filter((e) => e.path)
          .map((e) => e.path[e.path.length - 1])
          .filter((field, index, arr) => arr.indexOf(field) === index);

        console.log('Field errors detected:', errorFields);
        toast.info(
          `Some fields may show default values: ${errorFields.join(', ')}`,
          {
            autoClose: 3000,
          }
        );
      }

      return {
        getUsersByRole: data?.getUsersByRole || {
          totalCount: 0,
          hasMore: false,
          currentPage: page,
          totalPages: 0,
          users: [],
        },
      };
    },
    retry: (failureCount, error) => {
      if (
        error?.message?.includes('Cannot return null for non-nullable field')
      ) {
        return false;
      }
      return failureCount < 3;
    },
  });
};

export {
  executeGraphQLWithPartialData,
  cleanupErrorData,
  DEFAULT_FIELD_CONFIG,
};
