import { _onlyIBrand } from '@/(___types)/_type-attributes';
import { DropdownField, InputField, Text } from '@/components/shared';
import { typeData } from '@/constants';
import {
  useCreateBrandDiscount,
  useGetJustBrands,
  useUpdateBrandDiscount,
} from '@/server-action/api/attribute';
import { useProducts } from '@/server-action/api/product';
import { Icon } from '@iconify/react/dist/iconify.js';
import { useForm } from '@tanstack/react-form';
import { memo } from 'react';
import { toast } from 'react-toastify';

interface propTypes {
  brandDiscountData?: {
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
  };
}

export const _BrandDiscount = memo(({ brandDiscountData }: propTypes) => {
  let brandOptions: { label: string; value: string }[] = [];
  let productOptions: { label: string; value: string }[] = [];

  const { mutateAsync: createBrandDiscount } = useCreateBrandDiscount();

  const { mutateAsync: updateBrandDiscount } = useUpdateBrandDiscount();

  const form = useForm({
    defaultValues: {
      brand: brandDiscountData?.brand?._id ?? '',
      product: brandDiscountData?.product?._id ?? '',
      type: brandDiscountData?.type ?? '',
      discount: brandDiscountData?.discount ?? 0,
      startDate: brandDiscountData?.startDate ?? '',
      endDate: brandDiscountData?.endDate ?? '',
    },
    onSubmit: async ({ value }) => {
      // const toSend = value.brandDiscount.map((brand) => brand);

      if (brandDiscountData) {
        await updateBrandDiscount({
          brandDiscount: value,
          id: brandDiscountData._id,
        });
      } else {
        const res = await createBrandDiscount(value);
        if (res?.data) {
          toast.success(res?.data?.message);
        }
      }
    },
  });

  const { data: brandData } = useGetJustBrands();

  const { data: productData } = useProducts(1, 100);

  productData?.getAllProducts?.products?.map((product) =>
    productOptions.push({
      label: product.name,
      value: product._id,
    })
  );

  brandData?.brand?.map((brand) =>
    brandOptions.push({
      label: brand.name,
      value: brand._id,
    })
  );

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      <div className={`flex flex-col gap-5`}>
        <section className="flex flex-col gap-2">
          <form.Field name={`brand`}>
            {(field) => (
              <DropdownField
                label="Brand Name"
                options={brandOptions}
                value={field.state.value}
                onChange={(e) => {
                  field.handleChange(e.target.value);
                }}
              />
            )}
          </form.Field>
        </section>
        <section className="flex flex-col gap-2">
          <form.Field name={`product`}>
            {(field) => (
              <DropdownField
                label="Product"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                options={productOptions}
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
                  onChange={(e) => field.handleChange(e.target.value)}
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
                  type="number"
                  min={0}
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
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  label="Start Date"
                  type="date"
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
                  value={field.state.value}
                  min={form.state.values.startDate}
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
