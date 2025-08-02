import { Icon } from '@iconify/react/dist/iconify.js';
import { Modal, Table, TableSkeletonLoader, Text } from '../../../shared';
import { useState } from 'react';
import { useOutsideClick } from '../../../../hooks/UseOutsideClick';
import { _TabHeader } from './_Tab-Header';
import { _BrandDiscount } from './_Brand-Discount';
import { _CategoryDiscount } from './_Category-Discount';
import { _IndividualDiscount } from './_Individual-Discount';
import { _NewCustomerDiscount } from './_New-Customer';

import {
  useDeleteBrandDiscount,
  useDeleteCategoryDiscount,
  useDeleteCustomerDiscount,
  useDeleteIndividualDiscount,
  useGetDiscounts,
  useUpdateCustomerDiscount,
} from '@/server-action/api/attribute';
import {
  useGetComapanyData,
  useUpdateCompany,
} from '@/server-action/api/company';
import { render } from '@react-pdf/renderer';

type AttributeState = {
  data: any;
};

export const AttributeDiscount = () => {
  const [addAttribute, setAddAttribute] = useState(false);

  const ref = useOutsideClick(() => setAddAttribute(false));

  const [attributeState, setAttributeState] = useState<AttributeState>();

  const { mutateAsync: handleDelete } = useDeleteCustomerDiscount();

  const { data, isLoading } = useGetDiscounts();

  const column = [
    {
      key: 'code',
      header: 'Brand name',
      render: (_: any, data: any) => {
        return <span>{data?.brand?.name}</span>;
      },
    },
    {
      key: 'product',
      header: 'Product List',
      render: (_: any, data: any) => {
        return <span>{data?.product?.name ?? 'N/A'}</span>;
      },
    },
    {
      key: 'type',
      header: 'Type',
    },
    {
      key: 'discount',
      header: 'Discount',
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (_: any, data: any) => (
        <div
          className={`px-2 rounded-lg py-1 text-center bg-red-400 ${
            data.isActive
              ? 'bg-fade-green text-parrot rounded'
              : 'bg-grey-extra rounded text-grey-400'
          }`}
        >
          {data.isActive ? 'Active' : 'Inactive'}
        </div>
      ),
    },
    {
      key: 'startDate',
      header: 'Start Date',
    },
    {
      key: 'endDate',
      header: 'End Date',
    },
  ];

  const categoryColumns = [
    {
      key: 'categoryName',
      header: 'Category Name',
      render: (_: any, data: any) => {
        return <span>{data?.category?.name}</span>;
      },
    },
    {
      key: 'subCategory',
      header: 'Sub-Category',
      render: (_: any, data: any) => {
        return (
          <span>
            {data?.category?.subCategories
              ?.filter((item: any) => item._id === data?.subCategory)
              .map((item: any) => item.name)
              .join(', ')}
          </span>
        );
      },
    },
    {
      key: 'type',
      header: 'Type',
    },
    {
      key: 'discount',
      header: 'Discount',
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (_: any, data: any) => (
        <div
          className={`px-2 rounded-lg py-1 text-center bg-red-400 ${
            data.isActive
              ? 'bg-fade-green text-parrot rounded'
              : 'bg-grey-extra rounded text-grey-400'
          }`}
        >
          {data.isActive ? 'Active' : 'Inactive'}
        </div>
      ),
    },
    {
      key: 'startDate',
      header: 'Start Date',
    },
    {
      key: 'endDate',
      header: 'End Date',
    },
  ];

  const individualData = [
    {
      key: 'name',
      header: 'Product Name',
      render: (_: any, data: any) => {
        return <span>{data?.product?.name?.slice(0, 10)}</span>;
      },
    },
    {
      key: 'type',
      header: 'Type',
    },
    {
      key: 'discount',
      header: 'Discount',
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (_: any, data: any) => (
        <div
          className={`px-2 rounded-lg py-1 text-center bg-red-400 ${
            data.isActive
              ? 'bg-fade-green text-parrot rounded'
              : 'bg-grey-extra rounded text-grey-400'
          }`}
        >
          {data.isActive ? 'Active' : 'Inactive'}
        </div>
      ),
    },
    {
      key: 'startDate',
      header: 'Start Date',
    },
    {
      key: 'endDate',
      header: 'End Date',
    },
  ];

  const newCustomerDiscountColumns = [
    {
      key: 'name',
      header: 'Discount Name',
    },
    {
      key: 'description',
      header: 'Discount Description',
    },
    {
      key: 'discountValue',
      header: 'Discount',
      render: (_: any, data: any) => {
        return (
          <span>
            {`${data?.discountType === 'percentage' ? data?.discountValue + '%' : 'Rs. ' + data?.discountValue}`}
          </span>
        );
      },
    },
  ];

  const { data: companyData } = useGetComapanyData();

  //functionality to switch the header toggle
  const [brandDiscountToggle, setBrandDiscountToggle] = useState(
    companyData?.getCompany?.activeDiscount === 'brand' ? true : false
  );
  const [categoryDiscountToggle, setCategoryDiscountToggle] = useState(
    companyData?.getCompany?.activeDiscount === 'category' ? true : false
  );
  const [productDiscountToggle, setProductDiscountToggle] = useState(
    companyData?.getCompany?.activeDiscount === 'individual' ? true : false
  );

  const [selectedTabs, setSelectedTabs] = useState('brands');

  const { mutateAsync: updateCompany } = useUpdateCompany();

  const { mutateAsync: handleUpdateCustomerDiscount } =
    useUpdateCustomerDiscount();

  const { mutateAsync: handleDeleteBrandDiscount } = useDeleteBrandDiscount();

  const { mutateAsync: handleDeleteCategoryDiscount } =
    useDeleteCategoryDiscount();

  const { mutateAsync: handleDeleteIndividualDiscount } =
    useDeleteIndividualDiscount();

  const handleToggle = async (type: any) => {
    if (type === 'brand') {
      setBrandDiscountToggle(true);
      setCategoryDiscountToggle(false);
      setProductDiscountToggle(false);
      await updateCompany({
        companyData: { activeDiscount: 'brand' },
        id: companyData?.getCompany?._id ?? '',
      });
    } else if (type === 'category') {
      setBrandDiscountToggle(false);
      setCategoryDiscountToggle(true);
      setProductDiscountToggle(false);
      await updateCompany({
        companyData: { activeDiscount: 'category' },
        id: companyData?.getCompany?._id ?? '',
      });
    } else if (type === 'product') {
      setBrandDiscountToggle(false);
      setCategoryDiscountToggle(false);
      setProductDiscountToggle(true);
      await updateCompany({
        companyData: { activeDiscount: 'individual' },
        id: companyData?.getCompany?._id ?? '',
      });
    }
  };

  return (
    <div className="rounded-xl bg-white">
      <section
        className="flex place-items-end justify-end p-4 border-b shadow-sm  border-grey-100 gap-6"
        id="search-filter"
      >
        <section
          className="flex items-center shadow-sm bg-primary-blue place-items-center gap-1 px-2 py-2 rounded cursor-pointer w-[18%] "
          id="filter"
          onClick={() => {
            setAddAttribute(true);
            setAttributeState({
              data: null,
            });
          }}
        >
          <Icon icon="si:add-line" color="#fff" fontSize={28} />
          <Text
            variant="white"
            size="body-base-default"
            className="whitespace-nowrap"
          >
            Add Discount
          </Text>
        </section>
      </section>

      <div className="bg-white p-3 rounded-b-3xl flex flex-col gap-4">
        <section className="bg-[#CDE0FF] p-4 gap-4 flex place-items-center justify-between rounded">
          <Text size="body-base-lg">New Customer Discount</Text>
        </section>

        <div className="h-[350px] overflow-scroll">
          {isLoading ? (
            <TableSkeletonLoader />
          ) : (
            <Table
              columns={newCustomerDiscountColumns}
              data={data?.customerDiscount?.discountRules ?? []}
              showEdit
              showDelete
              editRow={(row) => {
                setAddAttribute(true);
                setAttributeState({
                  data: row,
                });
                setSelectedTabs('order');
              }}
              toggleActive={'validity.isActive'}
              showToggle
              onToggle={(row) =>
                handleUpdateCustomerDiscount({
                  discountData: {
                    ...row,
                    validity: {
                      isActive: !row.validity.isActive,
                    },
                  },
                  id: row._id,
                })
              }
              deleteRow={(row) => handleDelete(row?._id)}
            />
          )}
        </div>
      </div>

      <div className="bg-white p-3 rounded-b-3xl flex flex-col gap-4">
        <section className="bg-[#CDE0FF] p-4 gap-4 flex place-items-center justify-between rounded">
          <Text size="body-base-lg">Brand Discount</Text>
          <div
            className="flex text-black cursor-pointer"
            // onClick={() => handleToggle(row)}
          >
            <label
              // htmlFor={`toggle-${row._id}`}
              className="flex cursor-pointer relative"
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={brandDiscountToggle}
                onChange={() => handleToggle('brand')}
              />
              <div
                className={`toggle-bg border-2 h-[18px] w-[36px] rounded-full transition-colors duration-200 ease-in-out ${
                  brandDiscountToggle
                    ? 'bg-blue-600 border-blue-600'
                    : 'bg-gray-200 border-gray-200'
                }`}
              >
                <div
                  className={`toggle-dot absolute left-0 top-1/2 -translate-y-1/2 bg-white w-4 h-4 rounded-full transition-transform duration-200 ease-in-out transform ${
                    brandDiscountToggle
                      ? 'translate-x-[19px] border-blue-600'
                      : 'translate-x-[1px] border-gray-200'
                  }`}
                />
              </div>
            </label>
          </div>
        </section>

        <div className="h-[350px] overflow-scroll">
          {isLoading ? (
            <TableSkeletonLoader />
          ) : (
            <Table
              columns={column}
              data={data?.discountBrands ?? []}
              showEdit
              showDelete
              editRow={(row) => {
                setAddAttribute(true);
                setSelectedTabs('brands');
                setAttributeState({
                  data: row,
                });
              }}
              deleteRow={(row) => handleDeleteBrandDiscount(row?._id)}
            />
          )}
        </div>
      </div>

      <div className="bg-white p-3 rounded-b-3xl flex flex-col gap-4">
        <section className="bg-[#CDE0FF] p-4 gap-4 flex place-items-center justify-between rounded">
          <Text size="body-base-lg">Category Wise</Text>
          <div
            className="flex text-black cursor-pointer"
            // onClick={() => handleToggle(row)}
          >
            <label
              // htmlFor={`toggle-${row._id}`}
              className="flex cursor-pointer relative"
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={categoryDiscountToggle}
                // onChange={() => setCategoryDiscountToggle((prev) => !prev)}
                onChange={() => handleToggle('category')}
              />
              <div
                className={`toggle-bg border-2 h-[18px] w-[36px] rounded-full transition-colors duration-200 ease-in-out ${
                  categoryDiscountToggle
                    ? 'bg-blue-600 border-blue-600'
                    : 'bg-gray-200 border-gray-200'
                }`}
              >
                <div
                  className={`toggle-dot absolute left-0 top-1/2 -translate-y-1/2 bg-white w-4 h-4 rounded-full transition-transform duration-200 ease-in-out transform ${
                    categoryDiscountToggle
                      ? 'translate-x-[19px] border-blue-600'
                      : 'translate-x-[1px] border-gray-200'
                  }`}
                />
              </div>
            </label>
          </div>
        </section>

        <section className="h-[350px] overflow-scroll">
          {isLoading ? (
            <TableSkeletonLoader />
          ) : (
            <Table
              columns={categoryColumns}
              data={data?.categoryDiscount ?? []}
              editRow={(row) => {
                setAddAttribute(true);
                setSelectedTabs('category');
                setAttributeState({
                  data: row,
                });
              }}
              showEdit
              showDelete
              deleteRow={(row) => handleDeleteCategoryDiscount(row?._id)}
            />
          )}
        </section>
      </div>

      <div className="bg-white p-3 rounded-b-3xl flex flex-col gap-4">
        <section className="bg-[#CDE0FF] p-4 gap-4 flex place-items-center justify-between rounded">
          <Text size="body-base-lg">Individual</Text>
          <div
            className="flex text-black cursor-pointer"
            // onClick={() => handleToggle(row)}
          >
            <label
              // htmlFor={`toggle-${row._id}`}
              className="flex cursor-pointer relative"
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={productDiscountToggle}
                // onChange={() => setProductDiscountToggle((prev) => !prev)}
                onChange={() => handleToggle('product')}
              />
              <div
                className={`toggle-bg border-2 h-[18px] w-[36px] rounded-full transition-colors duration-200 ease-in-out ${
                  productDiscountToggle
                    ? 'bg-blue-600 border-blue-600'
                    : 'bg-gray-200 border-gray-200'
                }`}
              >
                <div
                  className={`toggle-dot absolute left-0 top-1/2 -translate-y-1/2 bg-white w-4 h-4 rounded-full transition-transform duration-200 ease-in-out transform ${
                    productDiscountToggle
                      ? 'translate-x-[19px] border-blue-600'
                      : 'translate-x-[1px] border-gray-200'
                  }`}
                />
              </div>
            </label>
          </div>
        </section>
        <section className="h-[350px] overflow-scroll">
          {isLoading ? (
            <TableSkeletonLoader />
          ) : (
            <Table
              columns={individualData}
              data={data?.individualDiscount ?? []}
              showEdit
              showDelete
              editRow={(row) => {
                setAddAttribute(true);
                setSelectedTabs('individual');
                setAttributeState({
                  data: row,
                });
              }}
              deleteRow={(row) => handleDeleteIndividualDiscount(row?._id)}
            />
          )}
        </section>
      </div>

      {addAttribute && (
        <Modal ref={ref}>
          <div className="p-8 flex flex-col gap-10 w-[510px] h-[550px] overflow-scroll">
            <Text size="body-lg-rare">Add Discount</Text>

            <section className="flex flex-col gap-6">
              <_TabHeader
                selectedTabs={selectedTabs}
                setSelectedTabs={setSelectedTabs}
              />
              {selectedTabs === 'brands' && (
                <div className="h-[450px] overflow-scroll">
                  <_BrandDiscount brandDiscountData={attributeState?.data} />
                </div>
              )}

              {selectedTabs === 'category' && (
                <div className="h-[450px] overflow-scroll">
                  <_CategoryDiscount
                    categoryDiscountData={attributeState?.data}
                  />
                </div>
              )}

              {selectedTabs === 'individual' && (
                <div className="h-[450px] overflow-scroll">
                  <_IndividualDiscount
                    individualDiscountData={attributeState?.data}
                  />
                </div>
              )}

              {selectedTabs === 'order' && (
                <div className="h-[450px] overflow-scroll">
                  <_NewCustomerDiscount
                    customerDiscountData={attributeState?.data}
                  />
                </div>
              )}
            </section>
          </div>
        </Modal>
      )}
    </div>
  );
};
