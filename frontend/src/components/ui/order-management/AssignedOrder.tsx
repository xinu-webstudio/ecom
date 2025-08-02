import { FrontendRoutes, OrderManagementBasicSetup } from '../../../constants';
import {
  Table,
  TitleBreadCrumb,
  TableSearchHeader,
  TableSkeletonLoader,
} from '../../shared';
import { memo, useState } from 'react';
import { useAssignedOrderContext } from '@/contexts/useAssignedOrders';
import { useDeleteOrder } from '@/server-action/api/order';
import { useNavigate } from 'react-router-dom';

export const AssignedOrder = memo(() => {
  const {
    assignOrderList,
    pageDetails,
    setPaginationDetails,
    isPending,
    isFetching,
    column,
  } = useAssignedOrderContext();
  const [searchTerm, setSearchTerm] = useState('');
  const nav = useNavigate();
  const filterAssignOrder = assignOrderList?.filter(
    (assignOrder) =>
      assignOrder?.customer?.name
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      assignOrder?.deliveryPerson?.name
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase())
  );

  const handleSearchChange = (value: string) => {
    setPaginationDetails((prev) => ({
      ...prev,
      limit: 100000,
      currentPage: 1,
    }));
    if (!value) {
      setPaginationDetails((prev) => ({
        ...prev,
        limit: 10,
        currentPage: 1,
      }));
    }
    setSearchTerm(value);
  };

  const { mutateAsync: handleDelete } = useDeleteOrder();

  return (
    <div className="flex flex-col pl-7 pr-8 gap-6" id="parent">
      <TitleBreadCrumb
        title="Assigned Orders"
        breadcrumbData={OrderManagementBasicSetup().assignedOrderBreadCrumbData}
      />

      <section className="bg-white rounded-lg shadow-sm" id="table-search">
        <TableSearchHeader
          onSearchChange={handleSearchChange}
          showfilter={false}
        />

        {isPending || isFetching ? (
          <TableSkeletonLoader />
        ) : (
          <div className="p-4">
            <Table
              columns={column}
              data={filterAssignOrder as []}
              showPagination
              showDelete
              viewRow={(row: any) =>
                nav(`${FrontendRoutes.ORDERTRACKING}/${row._id}?from=completed`)
              }
              deleteRow={async (row) => {
                await handleDelete(row?._id);
              }}
              paginationDetails={pageDetails}
              onItemsPerPageChange={(page) =>
                setPaginationDetails?.({
                  limit: page,
                  currentPage: pageDetails?.currentPage ?? 1,
                })
              }
              onPageChange={(page) => {
                setPaginationDetails?.({
                  limit: pageDetails?.limit ?? 10,
                  currentPage: page,
                });
              }}
              showAction={false}
            />
          </div>
        )}
      </section>
    </div>
  );
});
