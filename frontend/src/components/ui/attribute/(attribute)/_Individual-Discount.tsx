import { DropdownField, InputField, Text } from '@/components/shared';
import { typeData } from '@/constants';
import {
  useCreateIndividualDiscount,
  useUpdateIndividualDiscount,
} from '@/server-action/api/attribute';
// import { useCreateIndividualDiscount } from '@/server-action/api/attribute';
import { useProducts } from '@/server-action/api/product';
import { Icon } from '@iconify/react/dist/iconify.js';
import { useForm } from '@tanstack/react-form';
import { memo } from 'react';
import { toast } from 'react-toastify';

interface propTypes {
  individualDiscountData?: {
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
  };
}

export const _IndividualDiscount = memo(
  ({ individualDiscountData }: propTypes) => {
    let productOptions: { label: string; value: string }[] = [];

    const { mutateAsync: createBrandDiscount } = useCreateIndividualDiscount();

    const { mutateAsync: updateDiscount } = useUpdateIndividualDiscount();

    const form = useForm({
      defaultValues: {
        product: individualDiscountData?.product?._id ?? '',
        type: individualDiscountData?.type ?? '',
        discount: individualDiscountData?.discount ?? 0,
        startDate: individualDiscountData?.startDate ?? '',
        endDate: individualDiscountData?.endDate ?? '',
      },
      onSubmit: async ({ value }) => {
        if (individualDiscountData) {
          await updateDiscount({
            brandDiscount: value,
            id: individualDiscountData._id,
          });
        } else {
          const res = await createBrandDiscount(value);
          if (res.data) toast.success(res?.data?.message);
        }
      },
    });

    const { data: productData } = useProducts(1, 100);

    productData?.getAllProducts.products?.map((product) =>
      productOptions.push({
        label: product.name,
        value: product._id,
      })
    );

    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
        className="flex flex-col gap-6"
      >
        <div className="flex flex-col gap-6">
          <section className="flex flex-col gap-2">
            <form.Field name={`product`}>
              {(field) => (
                <DropdownField
                  label="Product"
                  options={productOptions}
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
                    name="number"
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
  }
);
