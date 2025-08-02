import { FrontendRoutes, OrderManagementBasicSetup } from '../../../constants';
import {
  Table,
  TitleBreadCrumb,
  TableSearchHeader,
  TableSkeletonLoader,
} from '../../shared';
import { TableData } from '../../shared/Table';
import { useNavigate } from 'react-router-dom';
import OrderFilter from '@/components/shared/filterComponents/OrderFilter';
import { memo, useState } from 'react';
import { useOrderContext } from '@/contexts/useNewOrders';
import { useDeleteOrder } from '@/server-action/api/order';

export const NewOrders = memo(() => {
  const {
    newOrdersList,
    pageDetails,
    setPaginationDetails,
    showFilter,
    setShowFilter,
    isPending,
    isFetching,
    column,
    setNewOrderList,
    originalOrderList,
  } = useOrderContext();

  const nav = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const filteredOrders = newOrdersList.filter((order) =>
    order?.customer?.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const { mutateAsync: handleDelete } = useDeleteOrder();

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

  return (
    <div className="flex flex-col pl-7 pr-8 gap-6" id="parent">
      <TitleBreadCrumb
        title="New Orders"
        breadcrumbData={OrderManagementBasicSetup().newOrderBreadcrumbData}
      />

      <section className="bg-white rounded-lg shadow-sm" id="table-search">
        <TableSearchHeader
          onFilterClick={() => setShowFilter((prev) => !prev)}
          onSearchChange={handleSearchChange}
        />

        {showFilter && (
          <OrderFilter
            newOrdersList={newOrdersList}
            setNewOrderData={setNewOrderList}
            setPaginationDetails={setPaginationDetails}
            originalOrderList={originalOrderList as any}
          />
        )}

        {isPending || isFetching ? (
          <TableSkeletonLoader />
        ) : (
          <div className="p-4">
            <Table
              columns={column}
              data={filteredOrders}
              showView
              showEdit
              viewRow={(row: TableData) =>
                nav(`${FrontendRoutes.ORDERVERIFY}/${row._id}`)
              }
              editRow={(row) => {
                nav(`${FrontendRoutes.ORDERVERIFY}/${row._id}#order-action`);
              }}
              showDelete
              deleteRow={async (row) => {
                await handleDelete(row?._id);
              }}
              showPagination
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
            />
          </div>
        )}
      </section>
    </div>
  );
});
