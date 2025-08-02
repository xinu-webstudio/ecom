import { DropdownField, InputField, Text } from '@/components/shared';
import { useAuth } from '@/hooks/useAuth';
import {
  useCreateNewCustomerDiscount,
  useUpdateCustomerDiscount,
} from '@/server-action/api/attribute';
import { Icon } from '@iconify/react/dist/iconify.js';
import { useForm } from '@tanstack/react-form';
import { toast } from 'react-toastify';

interface propTypes {
  customerDiscountData?: {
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
  };
}

export const _NewCustomerDiscount = ({ customerDiscountData }: propTypes) => {
  const { mutateAsync: createCustomerDiscount } =
    useCreateNewCustomerDiscount();

  const { mutateAsync: handleUpdate } = useUpdateCustomerDiscount();

  const { data: userData } = useAuth();

  const form = useForm({
    defaultValues: {
      name: customerDiscountData?.name ?? '',
      description: customerDiscountData?.description ?? '',
      discountType: customerDiscountData?.discountType ?? '',
      discount: customerDiscountData?.discountValue ?? 0,
      orderLimit: customerDiscountData?.conditions?.orderCount ?? 0,
    },
    onSubmit: async ({ value }) => {
      const toSend = {
        name: value.name,
        description: value.description,
        discountType: value.discountType,
        type: 'first_n_orders',
        discountValue: Number(value.discount),
        conditions: {
          orderCount: Number(value.orderLimit),
        },
        validity: {
          startDate: new Date(),
          isActive: true,
        },
        // createdBy: userData?.user?._id,
      };
      if (customerDiscountData) {
        await handleUpdate({
          id: customerDiscountData._id,
          discountData: toSend,
        });
      } else {
        const res = await createCustomerDiscount(toSend);
        if (res.data) toast.success(res?.data?.message);
      }
    },
  });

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
          <form.Field name={`name`}>
            {(field) => (
              <InputField
                label="Discount Name"
                placeholder="Enter discount name"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
              />
            )}
          </form.Field>
        </section>

        <section className="flex place-items-center gap-4">
          <div className="w-full">
            <form.Field name={`description`}>
              {(field) => (
                <InputField
                  label="Discount Description"
                  placeholder="Enter discount description"
                  name="number"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value as any)}
                />
              )}
            </form.Field>
          </div>
        </section>

        <section className="flex place-items-center gap-4">
          <div className="w-[50%]">
            <form.Field name={`discountType`}>
              {(field) => (
                <DropdownField
                  label="Discount type"
                  options={[
                    {
                      label: 'Free Delivery',
                      value: 'free_delivery',
                    },
                    {
                      label: 'Discount',
                      value: 'discount',
                    },
                  ]}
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
                  type="text"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value as any)}
                />
              )}
            </form.Field>
          </div>
        </section>

        <section className="flex place-items-center gap-4">
          <div className="w-full">
            <form.Field name={`orderLimit`}>
              {(field) => (
                <InputField
                  label="Order Validation Limit"
                  placeholder="Enter the order limit"
                  name="number"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value as any)}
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
};
