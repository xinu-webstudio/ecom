import type React from 'react';

import { useState, useEffect } from 'react';
import { OrderManagementBasicSetup } from '../../../constants';
import { Table, Modal, TableSearchHeader } from '../../shared';
import type { IOrder } from '@/(___types)';
import { useDeleteOrder } from '@/server-action/api/order';
import { useOutsideClick } from '@/hooks/UseOutsideClick';
import { _AddDeliveryPerson } from '../delivery-management/(assign-delivery)/_Add-Delivery-Person';

interface _cancelledOrderData {
  order: IOrder[];
  isAdmin?: boolean;
  paginationDetails?: {
    currentPage: number;
    limit: number;
    totalCount: number;
  };
  setPaginationDetails?: React.Dispatch<
    React.SetStateAction<{
      page: number;
      limit: number;
    }>
  >;
  showFilter: boolean;
  setShowFilter: React.Dispatch<React.SetStateAction<boolean>>;
  isPending: boolean;
  isFetching: boolean;
}

export const CancelledOrders = ({
  order,
  paginationDetails,
  setPaginationDetails,
  showFilter,
  setShowFilter,
  isFetching,
  isPending,
  isAdmin = false,
}: _cancelledOrderData) => {
  const { mutateAsync: deleteOrder } = useDeleteOrder();
  const [filteredOrders, setFilteredOrders] = useState<IOrder[]>(order);

  useEffect(() => {
    setFilteredOrders(order);
  }, [order]);

  const handleDeleteOrder = async (id: string) => {
    await deleteOrder(id);
  };

  const handleSearchChange = (value: string) => {
    if (!value.trim()) {
      setFilteredOrders(order);
      return;
    }

    setPaginationDetails?.((prev) => ({ ...prev, limit: 500 }));

    const searchLower = value.toLowerCase();
    const filtered = order.filter((item) => {
      const customerName = item?.customer?.name?.toLowerCase() || '';
      const orderNumber = item?._id?.toLowerCase() || '';
      const status = item?.orderStatus?.toLowerCase() || '';
      const reason = item?.cancellation?.reason;
      const orderDate = item?.createdAt
        ? new Date(item.createdAt).toLocaleDateString('en-US')
        : '';

      return (
        orderNumber.includes(searchLower) ||
        customerName.includes(searchLower) ||
        status.includes(searchLower) ||
        reason.includes(searchLower) ||
        orderDate.includes(searchLower)
      );
    });

    setFilteredOrders(filtered);
  };
  const [_assignDeliveryPerson, _setAssignDeliveryPerson] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<IOrder | null>(null);
  const [_assignDelivery, _setAssignDelivery] = useState(false);
  const _assignRef = useOutsideClick(() => _setAssignDelivery(false));
  const [_removeDelivery, _setRemoveDelivery] = useState(false);
  const _assignDeliveryRef = useOutsideClick(() =>
    _setAssignDeliveryPerson(false)
  );
  return (
    <div className="flex flex-col gap-6" id="parent">
      <section className="bg-white rounded-lg shadow-sm" id="table-search">
        <TableSearchHeader
          onFilterClick={() => setShowFilter((prev) => !prev)}
          filterKey={[
            'customerName',
            'orderNumber',
            'phone',
            'status',
            'reason',
          ]}
          originalData={filteredOrders.map((order) => ({
            ...order,
            customerName: order.customer?.name || '',
          }))}
          setFilteredData={setFilteredOrders}
          setPagination={setPaginationDetails}
          showfilter={false}
          placeHolder="Search by Customer Name..."
        />

        <div className="">
          <Table
            columns={OrderManagementBasicSetup().cancelledOrderTableColumn}
            data={filteredOrders}
            paginationDetails={paginationDetails}
            showPagination
            showAction
            showButton={isAdmin ? false : true}
            buttonTitle={`Assign`}
            showDelete
            onButtonClick={(row) => {
              _setAssignDeliveryPerson(true);
              setSelectedOrder(row);
            }}
            deleteRow={(row) => handleDeleteOrder(row?._id)}
            onItemsPerPageChange={(page) =>
              setPaginationDetails?.({
                limit: page,
                page: paginationDetails?.currentPage ?? 1,
              })
            }
            onPageChange={(page) => {
              setPaginationDetails?.({
                limit: paginationDetails?.limit ?? 10,
                page,
              });
            }}
          />

          {_assignDelivery && (
            <Modal
              ref={_assignRef}
              classname="w-[35%] h-[450px] overflow-scroll "
            >
              <_AddDeliveryPerson
                buttonTitle="Submit"
                onCancel={() => _setAssignDelivery(false)}
                title="Assign Delivery Person"
                orderDetails={selectedOrder}
              />
            </Modal>
          )}

          {_assignDeliveryPerson && (
            <Modal
              ref={_assignDeliveryRef}
              classname="h-[550px]  overflow-scroll"
            >
              <_AddDeliveryPerson
                title="Assign Delivery Person"
                buttonTitle="Submit"
                onCancel={() => _setAssignDeliveryPerson(false)}
                orderDetails={selectedOrder}
              />
            </Modal>
          )}
        </div>
      </section>
    </div>
  );
};
