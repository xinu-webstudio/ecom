import { DropdownField, InputField, Text } from '@/components/shared';
import { typeData } from '@/constants';
import { _useSelectSubCategory } from '@/hooks/useSelectSubCategory';
import {
  useCreateCategoryDiscount,
  useUpdateCategoryDiscount,
} from '@/server-action/api/attribute';
import { useCategories } from '@/server-action/api/category';
import { Icon } from '@iconify/react/dist/iconify.js';
import { useForm } from '@tanstack/react-form';
import { memo, useState, useEffect } from 'react';
import { toast } from 'react-toastify';

interface propTypes {
  categoryDiscountData?: {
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
  };
}

export const _CategoryDiscount = memo(({ categoryDiscountData }: propTypes) => {
  let categoryOptions: { value: string; label: string }[] = [];

  const [subOptions, setSubOptions] = useState<
    { value: string; label: string }[]
  >([]);

  const { mutateAsync: createCategoryDiscount } = useCreateCategoryDiscount();
  const { mutateAsync: updateCategoryDiscount } = useUpdateCategoryDiscount();
  const { data: categoriesData } = useCategories();

  const form = useForm({
    defaultValues: {
      category: categoryDiscountData?.category?._id ?? '',
      subCategory: categoryDiscountData?.subCategory ?? '',
      discount: categoryDiscountData?.discount ?? 0,
      type: categoryDiscountData?.type ?? '',
      startDate: categoryDiscountData?.startDate ?? '',
      endDate: categoryDiscountData?.endDate ?? '',
    },
    onSubmit: async ({ value }) => {
      try {
        if (categoryDiscountData) {
          await updateCategoryDiscount({
            brandDiscount: value,
            id: categoryDiscountData._id,
          });
        } else {
          const res = await createCategoryDiscount(value);
          if (res?.data) {
            toast.success(res?.data?.message);
          }
        }
      } catch (error) {
        toast.error(error as string);
      }
    },
  });

  // Helper function to get subcategories for a given category ID
  const getSubcategoriesForCategory = (categoryId: string) => {
    if (!categoriesData?.categories || !categoryId) return [];

    const subCat = _useSelectSubCategory({
      category: categoriesData.categories,
      selectedCategroyId: categoryId,
    });

    return (
      subCat?.map((item) => ({
        value: item._id,
        label: item.name,
      })) || []
    );
  };

  // Initialize subcategories when component mounts (for edit mode)
  useEffect(() => {
    if (categoryDiscountData?.category?._id && categoriesData?.categories) {
      const initialSubOptions = getSubcategoriesForCategory(
        categoryDiscountData.category._id
      );
      setSubOptions(initialSubOptions);
    }
  }, [categoryDiscountData?.category?._id, categoriesData?.categories]);

  // Build category options
  categoriesData?.categories.forEach((cat) =>
    categoryOptions.push({
      value: cat._id,
      label: cat.name,
    })
  );

  const handleCategoryChange = (categoryId: string, field: any) => {
    field.handleChange(categoryId);

    // Reset subcategory when category changes
    form.setFieldValue('subCategory', '');

    // Update subcategory options
    const newSubOptions = getSubcategoriesForCategory(categoryId);
    setSubOptions(newSubOptions);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
      className="flex flex-col gap-6"
    >
      <div className="flex flex-col gap-5">
        <section className="flex flex-col gap-2">
          <form.Field name={`category`}>
            {(field) => (
              <DropdownField
                label="Category"
                options={categoryOptions}
                value={field.state.value}
                onChange={(e) => handleCategoryChange(e.target.value, field)}
              />
            )}
          </form.Field>
        </section>

        <section className="flex flex-col gap-2">
          <form.Field name={`subCategory`}>
            {(field) => (
              <DropdownField
                label="Sub-Category"
                options={subOptions}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
              />
            )}
          </form.Field>
        </section>

        <section className="flex place-items-center gap-4">
          <div className="w-[50%]">
            <form.Field name={`type`}>
              {(field) => (
                <DropdownField
                  label="Type"
                  options={typeData}
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value as any)}
                />
              )}
            </form.Field>
          </div>
          <div className="w-[50%]">
            <form.Field name={`discount`}>
              {(field) => (
                <InputField
                  label="Discount"
                  placeholder="Enter Discount"
                  value={field.state.value}
                  onChange={(e) => {
                    const value = e.target.value;
                    // Only allow positive numbers and prevent negative values
                    if (
                      value === '' ||
                      (Number(value) >= 0 && !isNaN(Number(value)))
                    ) {
                      field.handleChange(value as any);
                    }
                  }}
                />
              )}
            </form.Field>
          </div>
        </section>

        <section className="flex place-items-center gap-4">
          <div className="w-[50%]">
            <form.Field name={`startDate`}>
              {(field) => (
                <InputField
                  label="Start Date"
                  type="date"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                />
              )}
            </form.Field>
          </div>
          <div className="w-[50%]">
            <form.Field name={`endDate`}>
              {(field) => (
                <InputField
                  label="End Date"
                  type="date"
                  min={form.state.values.startDate}
                  value={field.state.value}
                  onChange={(e) => {
                    const startDate = form.state.values.startDate;
                    const endDate = e.target.value;
                    if (startDate && endDate && startDate > endDate) {
                      toast.error('End date cannot be before start date');
                      return;
                    }

                    field.handleChange(e.target.value);
                  }}
                />
              )}
            </form.Field>
          </div>
        </section>
      </div>

      <button className="bg-primary-blue py-3 px-2 w-[25%] rounded flex place-items-center gap-2">
        <Text size="body-base-default" variant="white">
          Submit
        </Text>
        <Icon icon="iconamoon:arrow-right-2" color="#fff" fontSize={16} />
      </button>
    </form>
  );
});
