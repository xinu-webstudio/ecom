import type React from 'react';
import { PaginationDetails } from '@/contexts/useProductList';
import { IProduct } from '@/(___types)';
import { useEffect, useState } from 'react';
import { useStore } from '@tanstack/react-store';
import { filterStore, filterActions } from '@/store/globalFilterStore';
import { MasterFilterForm, FilterConfig } from '../MasterFilterForm';
import { useCategories } from '@/server-action/api/category';

interface ProductFilterProps {
  originalProduct: IProduct[];
  newProductList: any[];
  setNewProductData: React.Dispatch<React.SetStateAction<IProduct[]>>;
  setPaginationDetails: React.Dispatch<React.SetStateAction<PaginationDetails>>;
}

const ProductFilter: React.FC<ProductFilterProps> = ({
  setNewProductData,
  originalProduct,
  setPaginationDetails,
}) => {
  const { data: categoryData } = useCategories();

  let productFilterConfig: FilterConfig[] = [
    {
      id: 1,
      name: 'category',
      type: 'select',
      label: 'Categories',
      placeholder: 'eg,. Grocery',
    },
    {
      id: 2,
      name: 'subCategory',
      type: 'select',
      label: 'Sub Categories',
      placeholder: 'eg,. Pantry Essentials',
    },
    {
      name: 'priceRange',
      type: 'text',
      label: 'Price Range',
      placeholder: 'eg,. Under Rs. 100',
    },
    {
      name: 'stock',
      type: 'text',
      label: 'Stock',
      placeholder: 'eg,. In Stock',
    },
  ];

  const [productFilter, setProductFilter] = useState(productFilterConfig);

  const filters = useStore(filterStore, (state) => state.filters);

  useEffect(() => {
    filterActions.registerFilter('category', (item, value) =>
      item?.category?.name.toLowerCase().includes(value.toLowerCase())
    );

    filterActions.registerFilter('subCategory', (item, value) =>
      (item?.subCategory?.name ?? '')
        .toLowerCase()
        .includes(value.toLowerCase())
    );

    filterActions.registerFilter('priceRange', (item, value) =>
      String(item.sellingPrice ?? '')
        .toLowerCase()
        .includes(value.toLowerCase())
    );

    filterActions.registerFilter('stock', (item, value) =>
      String(item.inventoryDetails?.totalStock ?? '')
        .toLowerCase()
        .includes(value.toLowerCase())
    );
  }, []);

  useEffect(() => {
    if (categoryData?.categories) {
      const categoryName = categoryData.categories.map((category) => ({
        label: category.name,
        value: category.name,
      }));

      setProductFilter((prev) =>
        prev.map((filter) =>
          filter.name === 'category'
            ? { ...filter, options: categoryName }
            : filter
        )
      );
    }
  }, [categoryData]);

  useEffect(() => {
    if (filters?.category) {
      const categoryName = categoryData?.categories?.filter((category) =>
        category?.name
          ?.toLowerCase()
          ?.includes(filters?.category?.toLowerCase())
      );

      const subCat = categoryName?.[0]?.subCategories?.map((subCategory) => {
        return {
          label: subCategory?.name,
          value: subCategory?.name,
        };
      });

      setProductFilter((prev) =>
        prev.map((filter) =>
          filter.name === 'subCategory'
            ? { ...filter, options: subCat }
            : filter
        )
      );
    }
  }, [filters]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    filterActions.setFilter(name, value);
    setPaginationDetails((prev) => ({ ...prev, limit: 100 }));
  };

  const handleApply = () => {
    console.log(originalProduct, 'original products');
    console.log(filters?.category);
    const filtered = filterActions.applyFilters(originalProduct);
    console.log(filtered, 'filtered products from apply');
    setNewProductData(filtered);

    if (filters.category) {
      setPaginationDetails((prev) => ({ ...prev, limit: 100 }));
      console.log(originalProduct, 'original');
      const filteredCategory = originalProduct?.filter((prod) =>
        prod?.category?.name
          ?.toLowerCase()
          ?.includes(filters?.category?.toLowerCase())
      );
      console.log(filteredCategory, 'filter');
      setNewProductData(filteredCategory);
    }
  };

  const handleClear = () => {
    filterActions.clearFilters();
    setPaginationDetails((prev) => ({ ...prev, limit: 10 }));
  };

  return (
    <MasterFilterForm
      config={productFilter}
      filters={filters}
      onFilterChange={(name, value) => {
        filterActions.setFilter(name, value);
      }}
      onApply={handleApply}
      onClear={handleClear}
      onHandleChange={handleChange}
    />
  );
};

export default ProductFilter;
