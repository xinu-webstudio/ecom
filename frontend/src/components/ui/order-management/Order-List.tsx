import {
  Table,
  TableSearchHeader,
  TableSkeletonLoader,
  TitleBreadCrumb,
} from '../../shared';
import { FrontendRoutes, OrderManagementBasicSetup } from '../../../constants';
import { useReactToPrint } from 'react-to-print';
import { useNavigate } from 'react-router-dom';
import { useConfirmOrderContext } from '@/contexts/useConfirmOrderList';
import OrderListFilter from '@/components/shared/filterComponents/OrderListFilter';
import { useRef, useState } from 'react';
import { PrintableOrderReceipt } from '@/pages/order-management/OrderPrint';
import { IOrder } from '@/(___types)';
import { useDeleteOrder } from '@/server-action/api/order';

export const OrderList = () => {
  const {
    column,
    isFetching,
    isPending,
    setPaginationDetails,
    pageDetails,
    newOrdersList,
    showFilter,
    setShowFilter,
    setNewOrderList,
  } = useConfirmOrderContext();
  const nav = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');

  const [selectedOrder, setSelectedOrder] = useState({} as IOrder);

  const filteredOrderList = newOrdersList.filter((filterOrder) =>
    filterOrder?.customer?.name?.includes(searchTerm.toLowerCase())
  );

  const contentRef = useRef<HTMLDivElement>(null);

  const print = useReactToPrint({
    contentRef,
  });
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

  const handlePrint = (row: any) => {
    setSelectedOrder(row as IOrder);
    setTimeout(() => {
      print();
    }, 100);
  };

  const { mutateAsync: handleDelete } = useDeleteOrder();

  return (
    <div className="flex flex-col pl-7 pr-8 gap-6" id="parent">
      <TitleBreadCrumb
        breadcrumbData={OrderManagementBasicSetup().orderListBreadcrumbData}
        title="Order List"
      />

      {/* <HeaderOptions
        filterOptions={FilterOptions}
        filterTitle="Sort By"
        secondButtonIcon="fontisto:export"
        secondButtonTitle="Export all order"
      /> */}

      <section className="bg-white rounded-lg shadow-sm" id="table-search">
        <TableSearchHeader
          onFilterClick={() => setShowFilter((prev) => !prev)}
          onSearchChange={handleSearchChange}
        />
        {showFilter && (
          <OrderListFilter
            newOrdersList={newOrdersList}
            setNewOrderData={setNewOrderList}
            setPaginationDetails={setPaginationDetails}
          />
        )}

        <div className="hidden print:block">
          <PrintableOrderReceipt ref={contentRef} order={selectedOrder} />
        </div>

        {isPending || isFetching ? (
          <TableSkeletonLoader />
        ) : (
          <div className="p-4">
            <Table
              columns={column}
              data={filteredOrderList}
              showEdit
              showView
              showDelete
              deleteRow={async (row) => {
                await handleDelete(row?._id);
              }}
              editRow={(row) => {
                nav(`${FrontendRoutes.ORDERTRACKING}/${row._id}#order-action`);
              }}
              viewRow={(row: any) =>
                nav(`${FrontendRoutes.ORDERTRACKING}/${row._id}`)
              }
              showPagination
              paginationDetails={pageDetails}
              showPrint={true}
              printAction={(row) => handlePrint(row)}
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
};
