import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../utils/ApiGateway';
import {
  _IBrand,
  _inputBrandDiscount,
  _inputCategoryDiscount,
  _inputIBrand,
  _inputIndividualDiscount,
  _inputVoucher,
  _IVoucher,
  _onlyIBrand,
} from '@/(___types)/_type-attributes';
import { graphqlClient, gql } from '../utils/GraphQlGateway';
import { _Category } from '@/(___types)/_type-Category';
import { toast } from 'react-toastify';
import { showUniqueToast } from '@/utils/toastUtils';

const categoryQueryDocument = gql`
  query GetAllCategories {
    getAllCategories {
      _id
      name
    }
  }
`;

export const useGetCategories = () => {
  return useQuery<{ categories: _Category[] }>({
    queryKey: ['categories'], // Add a queryKey
    queryFn: async () => {
      const res = await graphqlClient<{ getAllCategories: _Category[] }>(
        categoryQueryDocument
      );
      return { categories: res?.getAllCategories || [] };
    },
  });
};

const voucherQueryDocument = gql`
  query GetCoupons {
    getCoupons {
      _id
      couponCode
      couponType
      value
      minPurchase
      maxUsage
      perUserLimit
      expiresOn
      status
      productRestrictions
      createdAt
      updatedAt
    }
  }
`;

export const useGetVouchers = () => {
  return useQuery<{ vouchers: _IVoucher[] }>({
    queryKey: ['coupon'],
    queryFn: async () => {
      const res = await graphqlClient<{ getCoupons: _IVoucher[] }>(
        voucherQueryDocument
      );
      return { vouchers: res?.getCoupons || [] };
    },
  });
};

export const useCreateVoucher = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (voucherData: _inputVoucher) =>
      apiClient.post('coupon', voucherData),
    onError: (error: any) => {
      showUniqueToast.error(error);
    },
    onSuccess(data, variables, context) {
      queryClient.invalidateQueries({ queryKey: ['coupon'] });
      showUniqueToast.success('Coupon Crated Successfully');
    },
  });
};

export const useUpdateVoucher = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ voucherData, id }: { voucherData: any; id: string }) =>
      apiClient.patch(`coupon/${id}`, voucherData),
    onError: (error: any) => {
      showUniqueToast.error(
        error?.response?.data?.message || 'An error occurred'
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupon'] });
      showUniqueToast.success('Coupons updated successfully');
    },
  });
};

export const useDeleteVoucher = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`coupon/${id}`),
    onError: (error: any) => {
      showUniqueToast.error(
        error?.response?.data?.message || 'Failed to delete coupons'
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupon'] }); // Refresh brand list
      showUniqueToast.success('Coupon deleted successfully');
    },
  });
};

export const useCreateBrand = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (brandData: _inputIBrand) => {
      const response = await apiClient.post('attributes/brand', brandData);
      return response.data;
    },
    onError: (error: any) => {
      showUniqueToast.error(error);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attribute-brand'] });
    },
  });
};

export const useUpdateBrand = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      brandData,
      id,
    }: {
      brandData: _inputIBrand;
      id: string;
    }) => apiClient.patch(`attributes/brand/${id}`, brandData),
    onError: (error: any) => {
      showUniqueToast.error(
        error?.response?.data?.message || 'An error occurred'
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attribute-brand'] });
      showUniqueToast.success('Product updated successfully');
    },
  });
};

const brandQueryDocument = gql`
  query GetBrands {
    getBrands {
      _id
      name
      isActive
      category {
        _id
        name
      }
    }
  }
`;

export const useGetBrands = () => {
  return useQuery<{ brand: _IBrand[] }>({
    queryKey: ['attribute-brand'],
    queryFn: async () => {
      const res = await graphqlClient<{ getBrands: _IBrand[] }>(
        brandQueryDocument
      );
      return { brand: res?.getBrands || [] };
    },
  });
};

export const useDeleteBrand = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`attributes/brand/${id}`),
    onError: (error: any) => {
      showUniqueToast.error(
        error?.response?.data?.message || 'Failed to delete brand'
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attribute-brand'] }); // Refresh brand list
      showUniqueToast.success('Brand deleted successfully');
    },
  });
};

const onlyBrandQueryDocument = gql`
  query GetBrands {
    getBrands {
      _id
      name
    }
  }
`;

export const useGetJustBrands = () => {
  return useQuery<{ brand: _onlyIBrand[] }>({
    queryKey: ['attribute-brand'],
    queryFn: async () => {
      const res = await graphqlClient<{ getBrands: _onlyIBrand[] }>(
        onlyBrandQueryDocument
      );
      return { brand: res?.getBrands || [] };
    },
  });
};

export const useCreateBrandDiscount = () => {
  return useMutation({
    mutationFn: (brandDiscountData: _inputBrandDiscount) =>
      apiClient.post('discounts/brand', brandDiscountData),
    onError: (error: any) => {
      showUniqueToast.error(error);
    },
  });
};

const discountQueryDocument = gql`
  query GetDiscountCategories {
    discountBrands: getDiscountBrands {
      _id
      isActive
      discount
      type
      startDate
      endDate
      brand {
        _id
        name
      }
      product {
        _id
        name
      }
    }
    categoryDiscount: getDiscountCategories {
      _id
      isActive
      discount
      type
      startDate
      endDate
      category {
        _id
        name
        description
        isActive
        images
        priority
        subCategories {
          _id
          name
          description
          isActive
          images
        }
      }
    }

    individualDiscount: getDiscountIndividuals {
      _id
      isActive
      discount
      type
      startDate
      endDate
      product {
        _id
        name
      }
    }

    customerDiscount: getDiscountRules {
      totalCount
      currentPage
      totalPages
      discountRules {
        _id
        name
        description
        type
        discountType
        discountValue
        priority
        createdAt
        updatedAt
        conditions {
          orderCount
        }
        validity {
          startDate
          endDate
          isActive
        }
      }
    }
  }
`;

export const useGetDiscounts = () => {
  return useQuery<{
    discountBrands: {
      _id: string;
      isActive: boolean;
      discount: number;
      type: string;
      startDate: string;
      endDate: string;
      brand: {
        _id: string;
        name: string;
      };
      product: {
        _id: string;
        name: string;
      };
    }[];
    categoryDiscount: {
      _id: string;
      isActive: boolean;
      subCategory: string;
      discount: number;
      type: string;
      startDate: string;
      endDate: string;
      category: {
        _id: string;
        name: string;
        subCategories: {
          _id: string;
          name: string;
        };
      };
    }[];
    individualDiscount: {
      _id: string;
      isActive: boolean;
      discount: number;
      type: string;
      startDate: string;
      endDate: string;
      product: {
        _id: string;
        name: string;
      };
    }[];
    customerDiscount: {
      totalCount: number;
      currentPage: number;
      totalPages: number;
      discountRules: {
        _id: string;
        name: string;
        description: string;
        type: string;
        discountType: string;
        discountValue: number;
        priority: number;
        createdAt: string;
        updatedAt: string;
        conditions: {
          orderCount: number;
        };
        validity: {
          startDate: string;
          endDate: string;
          isActive: boolean;
        };
      }[];
    };
  }>({
    queryKey: ['discounts'],
    queryFn: () =>
      graphqlClient<{
        discountBrands: {
          _id: string;
          isActive: boolean;
          discount: number;
          type: string;
          startDate: string;
          endDate: string;
          brand: {
            _id: string;
            name: string;
          };
          product: {
            _id: string;
            name: string;
          };
        }[];
        categoryDiscount: {
          _id: string;
          isActive: boolean;
          subCategory: string;
          discount: number;
          type: string;
          startDate: string;
          endDate: string;
          category: {
            _id: string;
            name: string;
            subCategories: {
              _id: string;
              name: string;
            };
          };
        }[];
        individualDiscount: {
          _id: string;
          isActive: boolean;
          discount: number;
          type: string;
          startDate: string;
          endDate: string;
          product: {
            _id: string;
            name: string;
          };
        }[];
        customerDiscount: {
          totalCount: number;
          currentPage: number;
          totalPages: number;
          discountRules: {
            _id: string;
            name: string;
            description: string;
            type: string;
            discountType: string;
            discountValue: number;
            priority: number;
            createdAt: string;
            updatedAt: string;
            conditions: {
              orderCount: number;
            };
            validity: {
              startDate: string;
              endDate: string;
              isActive: boolean;
            };
          }[];
        };
      }>(discountQueryDocument),
  });
};

export const useUpdateBrandDiscount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ brandDiscount, id }: { brandDiscount: any; id: string }) =>
      apiClient.patch(`discounts/brand/${id}`, brandDiscount),

    onError: (error: any) => {
      showUniqueToast.error(
        error?.response?.data?.message || 'Failed to update discount'
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
      showUniqueToast.success('Discount updated successfully');
    },
  });
};

export const useDeleteBrandDiscount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`discounts/brand/${id}`),
    onError: (error: any) => {
      showUniqueToast.error(
        error?.response?.data?.message || 'Failed to delete discount'
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['discounts'] });
      showUniqueToast.success('Discount deleted successfully');
    },
  });
};

export const useUpdateCategoryDiscount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ brandDiscount, id }: { brandDiscount: any; id: string }) =>
      apiClient.patch(`discounts/category/${id}`, brandDiscount),

    onError: (error: any) => {
      showUniqueToast.error(
        error?.response?.data?.message || 'Failed to update discount'
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
      showUniqueToast.success('Discount updated successfully');
    },
  });
};

export const useDeleteCategoryDiscount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`discounts/category/${id}`),
    onError: (error: any) => {
      showUniqueToast.error(
        error?.response?.data?.message || 'Failed to delete discount'
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['discounts'] });
      showUniqueToast.success('Discount deleted successfully');
    },
  });
};

export const useUpdateIndividualDiscount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ brandDiscount, id }: { brandDiscount: any; id: string }) =>
      apiClient.patch(`discounts/individual/${id}`, brandDiscount),

    onError: (error: any) => {
      showUniqueToast.error(
        error?.response?.data?.message || 'Failed to update discount'
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
      showUniqueToast.success('Discount updated successfully');
    },
  });
};

export const useDeleteIndividualDiscount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`discounts/individual/${id}`),
    onError: (error: any) => {
      showUniqueToast.error(
        error?.response?.data?.message || 'Failed to delete discount'
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['discounts'] });
      showUniqueToast.success('Discount deleted successfully');
    },
  });
};

export const useCreateCategoryDiscount = () => {
  return useMutation({
    mutationFn: (categoryDiscountData: _inputCategoryDiscount) =>
      apiClient.post('discounts/category', categoryDiscountData),
    onError: (error: any) => {
      showUniqueToast.error(error);
    },
  });
};

export const useCreateIndividualDiscount = () => {
  return useMutation({
    mutationFn: (brandDiscountData: _inputIndividualDiscount) =>
      apiClient.post('discounts/individual', brandDiscountData),
    onError: (error: any) => {
      showUniqueToast.error(error);
    },
  });
};

export const useCreateNewCustomerDiscount = () => {
  return useMutation({
    mutationFn: (newCustomerDiscountData: any) =>
      apiClient.post('rules', newCustomerDiscountData),
    onError: (error: any) => {
      showUniqueToast.error(error);
    },
  });
};

export const useDeleteCustomerDiscount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`rules/${id}`),
    onError: (error: any) => {
      showUniqueToast.error(
        error?.response?.data?.message || 'Failed to delete discount'
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['discounts'] });
      showUniqueToast.success('Discount deleted successfully');
    },
  });
};

export const useUpdateCustomerDiscount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ discountData, id }: { discountData: any; id: string }) =>
      apiClient.put(`rules/${id}`, discountData),
    onError: (error: any) => {
      showUniqueToast.error(
        error?.response?.data?.message || 'Failed to update discount'
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['discounts'] });
      showUniqueToast.success('Discount updated successfully');
    },
  });
};
