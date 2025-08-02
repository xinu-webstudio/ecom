import { Icon } from '@iconify/react/dist/iconify.js';
import {
  DropdownField,
  InputField,
  Modal,
  Table,
  TableSearchHeader,
  TableSkeletonLoader,
  Text,
} from '../../../shared';
import { useEffect, useState } from 'react';
import { useOutsideClick } from '../../../../hooks/UseOutsideClick';

import { useForm } from '@tanstack/react-form';
import {
  useCreateVoucher,
  useDeleteVoucher,
  useGetVouchers,
  useUpdateVoucher,
} from '@/server-action/api/attribute';
import { _IVoucher } from '@/(___types)/_type-attributes';
import { FieldApi } from '@tanstack/react-form';
import { DateFormatter } from '@/utils/DateFormatter';
export const AttributeVoucher = () => {
  const [addAttribute, setAddAttribute] = useState(false);

  const ref = useOutsideClick(() => setAddAttribute(false));
  const [editData, setEditData] = useState<_IVoucher | undefined>(undefined);
  const column = [
    {
      key: 'couponCode',
      header: 'Code',
    },
    {
      key: 'couponType',
      header: 'Type',
    },
    {
      key: 'value',
      header: 'Discount',
      render: (_: any, data: any) => {
        return (
          <span>
            {`${data?.couponType === 'percentage' ? data?.value + '%' : 'Rs. ' + data?.value}`}
          </span>
        );
      },
    },

    {
      key: 'startDate',
      header: 'Start Date',
      render: (_: any, data: any) => {
        const date = DateFormatter(data?.createdAt);
        return (
          <span>
            {date && !isNaN(date.getTime())
              ? date.toLocaleString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })
              : 'Invalid Date'}
          </span>
        );
      },
    },
    {
      key: 'expiresOn',
      header: 'End Date',
      render: (_: any, data: any) => {
        const date = DateFormatter(data?.expiresOn);
        return (
          <span>
            {date && !isNaN(date.getTime())
              ? date.toLocaleString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })
              : 'Invalid Date'}
          </span>
        );
      },
    },
  ];

  const { mutateAsync: createVoucher } = useCreateVoucher();
  const { mutateAsync: updateVoucher } = useUpdateVoucher();
  const { data: voucherData, isLoading } = useGetVouchers();
  const { mutateAsync: deleteVoucher } = useDeleteVoucher();

  const FieldError = ({ field }: { field: FieldApi<any, any> }) => {
    if (field.state.meta.errors.length > 0) {
      return (
        <div className="min-h-[20px]">
          <span className="text-red text-xs">{field.state.meta.errors[0]}</span>
        </div>
      );
    }
    return <div className="min-h-[20px]" />;
  };

  const form = useForm({
    defaultValues: {
      couponCode: editData?.couponCode ?? '',
      couponType: editData?.couponType ?? '',
      value: editData?.value ?? '',
      expiresOn: editData?.expiresOn
        ? new Date(Number(editData.expiresOn)).toISOString().split('T')[0]
        : null,
      maxUsage: editData?.maxUsage ?? 0,
      status: editData?.status ?? '',
    },

    onSubmit: async ({ value }) => {
      const data = {
        couponCode: value.couponCode,
        couponType: value.couponType,
        maxUsage: value.maxUsage,
        perUserLimit: 1,
        status: value.status,
        value: Number(value.value),
        expiresOn: value.expiresOn ? new Date(value.expiresOn) : undefined,
      };
      if (editData) {
        const res = await updateVoucher({
          voucherData: data,
          id: editData?._id,
        });
        if (res.data.success) {
          setAddAttribute(false);
          useEffect(() => {
            form.reset({
              couponCode: '',
              couponType: '',
              value: '',
              expiresOn: null,
              maxUsage: 0,
              status: '',
            });
          }, []);
        }
      } else {
        const res = await createVoucher(data);
        if (res.data.success) {
          setAddAttribute(false);
        }
      }
    },
  });

  const [searchTerm, setSearchTerm] = useState('');
  const filterVourcherData = voucherData?.vouchers?.filter(
    (voucher) =>
      voucher?.couponCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      voucher?.status?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      voucher?.value?.toString().includes(searchTerm)
  );

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
  };

  const activeToggle = async (row: any) => {
    try {
      const status = row?.status === 'active';
      console.log(status, 'status');
      const formData = new FormData();
      formData.append('status', status ? 'inactive' : 'active');
      await updateVoucher({
        id: row?._id,
        voucherData: formData,
      });
    } catch (error) {}
  };

  return (
    <div className="rounded-xl bg-white">
      <section
        className="flex place-items-center justify-between  gap-2"
        id="search-filter"
      >
        <div className="w-full">
          <TableSearchHeader
            showfilter={false}
            onSearchChange={handleSearchChange}
          />
        </div>

        <section
          className="flex mx-2 shadow-sm bg-primary-blue place-items-center gap-1 px-4 py-3 rounded cursor-pointer"
          id="filter"
          onClick={() => {
            setEditData(undefined);
            form.reset({
              couponCode: '',
              couponType: '',
              value: '',
              expiresOn: null,
              maxUsage: 0,
              status: '',
            });
            setAddAttribute(true);
          }}
        >
          <Icon icon="si:add-line" color="#fff" fontSize={20} />
          <Text
            variant="white"
            size="body-base-default"
            className="whitespace-nowrap"
          >
            Add Coupons
          </Text>
        </section>
      </section>

      <div className="bg-white p-3 rounded-b-3xl">
        {isLoading ? (
          <TableSkeletonLoader />
        ) : (
          <Table
            columns={column}
            data={(filterVourcherData as unknown as _IVoucher[]) || []}
            showEdit
            editRow={(row) => {
              setEditData(row);
              setAddAttribute(true);
            }}
            showToggle={true}
            onToggle={(row) => {
              activeToggle(row);
            }}
            showDelete
            deleteRow={(row) => deleteVoucher(row._id)}
            showAction={true}
          />
        )}
      </div>

      {addAttribute && (
        <Modal ref={ref}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              form.handleSubmit();
            }}
            className="px-10 py-5 flex flex-col gap-4 w-[510px]"
          >
            <Text size="body-lg-rare">
              {' '}
              {editData ? 'Edit' : 'Add'} Coupons
            </Text>

            <section className="flex flex-col gap-4">
              <div className="flex flex-col">
                <form.Field name="couponCode">
                  {(field) => (
                    <div className="flex flex-col">
                      <InputField
                        label="Code"
                        placeholder="eg. Example 20"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        className="shadow-sm outline-none p-2 rounded border border-opacity-[.6] border-[#425066]"
                      />
                      <FieldError field={field} />
                    </div>
                  )}
                </form.Field>
              </div>
            </section>

            <section className="grid grid-cols-2 gap-4">
              <form.Field name="couponType">
                {(field) => (
                  <div className="flex flex-col">
                    <DropdownField
                      label="Type"
                      options={[
                        { label: 'Percentage', value: 'percentage' },
                        {
                          label: 'Amount',
                          value: 'amount',
                        },
                      ]}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      className="shadow-sm outline-none p-2 rounded border border-opacity-[.6] border-[#425066]"
                    />
                    <FieldError field={field} />
                  </div>
                )}
              </form.Field>

              <form.Field name="value">
                {(field) => (
                  <div>
                    <InputField
                      label="Discount"
                      placeholder="Enter Discount"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      className="shadow-sm outline-none p-2 rounded border border-opacity-[.6] border-[#425066]"
                    />
                    <FieldError field={field} />
                  </div>
                )}
              </form.Field>
            </section>

            <section className="grid grid-cols-2 gap-4">
              <form.Field name="maxUsage">
                {(field) => (
                  <div className="flex flex-col">
                    <InputField
                      label="Max Usages"
                      type="number"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) =>
                        field.handleChange(e.target.value as any)
                      }
                      className="shadow-sm outline-none p-2 rounded border border-opacity-[.6] border-[#425066]"
                    />
                    <FieldError field={field} />
                  </div>
                )}
              </form.Field>

              <form.Field name="expiresOn">
                {(field) => (
                  <div className="flex flex-col">
                    <InputField
                      label="Expiry Date"
                      type="date"
                      value={field.state.value as any}
                      onBlur={field.handleBlur}
                      onChange={(e) =>
                        field.handleChange(e.target.value as any)
                      }
                      className="shadow-sm outline-none p-2 rounded border border-opacity-[.6] border-[#425066]"
                    />
                    <FieldError field={field} />
                  </div>
                )}
              </form.Field>

              <div className="w-full">
                <form.Field name="status">
                  {(field) => (
                    <div className="flex flex-col">
                      <DropdownField
                        label="Status"
                        options={[
                          { label: 'Active', value: 'active' },
                          {
                            label: 'InActive',
                            value: 'inactive',
                          },
                        ]}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        className="shadow-sm outline-none p-2 rounded border border-opacity-[.6] border-[#425066]"
                      />
                      <FieldError field={field} />
                    </div>
                  )}
                </form.Field>
              </div>
            </section>

            <button
              type="submit"
              className="bg-primary-blue text-white rounded inline-flex items-center gap-2 py-2 px-4 w-fit"
            >
              <Text size="body-base-default" variant="white" className="flex">
                {editData ? 'Update' : 'Submit'}
              </Text>
              <Icon icon="iconamoon:arrow-right-2" color="#fff" fontSize={16} />
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};
