import { Icon } from '@iconify/react/dist/iconify.js';
import {
  Modal,
  Table,
  TableSearchHeader,
  TableSkeletonLoader,
  Text,
} from '../../../shared';
import { useCallback, useState } from 'react';
import { useOutsideClick } from '../../../../hooks/UseOutsideClick';
import { useDeleteBrand, useGetBrands } from '@/server-action/api/attribute';
import { AddAttributeBrand } from './Add-Attribute-Brand';
import { _IBrand, _updateIBrand } from '@/(___types)/_type-attributes';

export const AttributeBrands = () => {
  const [addAttribute, setAddAttribute] = useState(false);

  const ref = useOutsideClick(() => setAddAttribute(false));
  const { data: brandData, isLoading } = useGetBrands();

  const [brandDetails, setBrandDetails] = useState<_updateIBrand>();
  const { mutate: deleteBrand } = useDeleteBrand();

  const handleDelete = useCallback(
    (id: string) => {
      deleteBrand(id, {
        onSuccess: () => ({}),
      });
    },
    [deleteBrand]
  );

  const column = [
    {
      key: 'name',
      header: 'Brand Names',
    },
    {
      key: '',
      header: 'Categories',
      render: (_: any, tableBrandData: any) => (
        <div>
          {tableBrandData?.category?.map((cat: any) => cat.name)?.join(', ')}{' '}
        </div>
      ),
    },
  ];

  const [searchTerm, setSearchTerm] = useState('');

  const filteredBrandData = brandData?.brand?.filter((brand) =>
    brand?.name?.toLowerCase().includes(searchTerm)
  );

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
  };

  return (
    <div className="rounded-xl bg-white">
      <section
        className="flex place-items-center justify-between  shadow-sm  border-grey-100 gap-4"
        id="search-filter"
      >
        <div className="w-full">
          <TableSearchHeader
            showfilter={false}
            onSearchChange={handleSearchChange}
          />
        </div>

        <section
          className="flex  shadow-sm bg-primary-blue place-items-center gap-1 px-2 mx-2 py-2 rounded cursor-pointer  "
          id="filter"
          onClick={() => setAddAttribute(true)}
        >
          <Icon icon="si:add-line" color="#fff" fontSize={28} />
          <Text
            variant="white"
            size="body-base-default"
            className="whitespace-nowrap"
          >
            Add Brand
          </Text>
        </section>
      </section>

      <div className="bg-white rounded-b-3xl">
        {isLoading ? (
          <TableSkeletonLoader />
        ) : (
          <Table
            columns={column}
            data={filteredBrandData || []}
            editRow={(row) => {
              setAddAttribute(true);
              setBrandDetails(row as unknown as _updateIBrand);
            }}
            showEdit
            showDelete
            deleteRow={(row) => handleDelete(row._id)}
          />
        )}
      </div>

      {addAttribute && (
        <Modal ref={ref}>
          <AddAttributeBrand
            attribute={brandDetails}
            onClose={() => setAddAttribute(false)}
          />
        </Modal>
      )}
    </div>
  );
};
