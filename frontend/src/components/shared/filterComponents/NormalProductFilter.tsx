import { IProduct } from '@/(___types)';
import { DropdownField } from '../DropDownField';
import { PaginationDetails } from '@/contexts/useNewOrders';
import { useCategories } from '@/server-action/api/category';
import { memo, useState } from 'react';

interface propTypes {
  originalProducts: IProduct[];
  setNewProductData: React.Dispatch<React.SetStateAction<IProduct[]>>;
  setPaginationDetails: React.Dispatch<React.SetStateAction<PaginationDetails>>;
}

export const NormalProductFilter = memo(
  ({
    originalProducts,
    setNewProductData,
    setPaginationDetails,
  }: propTypes) => {
    const { data: categoryData } = useCategories();

    const categoryOptions = categoryData?.categories?.map((category) => ({
      value: category.name,
      label: category.name,
    }));

    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedSubCategory, setSelectedSubCategory] = useState('');

    const [subCategoryOptions, setSubCategoryOptions] = useState([
      {
        value: '',
        label: '',
      },
    ]);

    const handleApplyFilter = () => {
      setPaginationDetails((prev) => {
        if (prev.currentPage !== 1) {
          return { ...prev, currentPage: 1 }; // Only update if necessary
        }
        return prev;
      });

      let filtered = [...originalProducts];

      if (selectedCategory) {
        filtered = filtered.filter(
          (product) =>
            product?.category?.name?.toLowerCase() ===
            selectedCategory.toLowerCase()
        );
      }
      if (selectedSubCategory && selectedSubCategory !== 'all') {
        filtered = filtered.filter(
          (product) =>
            product?.subCategory?.name?.toLowerCase() ===
            selectedSubCategory.toLowerCase()
        );
      }

      console.log(filtered, 'Filtered products from apply');
      setNewProductData(filtered);
    };

    const handleClear = () => {
      // Reset pagination when clearing filters
      setPaginationDetails((prev) => ({
        ...prev,
        currentPage: 1, // Reset to page 1
        limit: 10,
      }));
      setSelectedCategory('');
      setSelectedSubCategory('');
      setNewProductData(originalProducts);
    };

    return (
      <div className="flex flex-col gap-3 bg-white p-4 border-b border-gray-400">
        <section className="flex place-items-center gap-3 w-full">
          <div className="w-full">
            <DropdownField
              label="Categories"
              firstInput="Categories"
              options={categoryOptions}
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                // Keep setting the limit to 500 here
                setPaginationDetails((prev) => ({
                  ...prev,
                  limit: 500,
                }));

                const subCategories = categoryData?.categories?.filter(
                  (category) => category.name === e.target.value
                );
                const sub = subCategories?.[0]?.subCategories?.map((sub) => ({
                  label: sub.name,
                  value: sub.name,
                }));
                setSubCategoryOptions([
                  { label: 'All', value: 'all' },
                  ...(sub || []),
                ]);
              }}
            />
          </div>
          {/* Rest of the dropdown and input fields */}
          <div className="w-full">
            <DropdownField
              label="Sub Categories"
              firstInput="Sub Categories"
              options={subCategoryOptions}
              value={selectedSubCategory}
              onChange={(e) => setSelectedSubCategory(e.target.value)}
            />
          </div>
        </section>
        <div className="mt-4 flex justify-end gap-2">
          <button
            className="bg-gray-500 text-white px-4 py-2 rounded"
            onClick={handleClear}
          >
            Clear
          </button>
          <button
            className="bg-blue-500 text-white px-4 py-2 rounded"
            onClick={handleApplyFilter}
          >
            Apply Filters
          </button>
        </div>
      </div>
    );
  }
);
