import { useState } from 'react';
import {
  HeaderOptions,
  Modal,
  Table,
  TableSearchHeader,
  TitleBreadCrumb,
} from '../../../';
import { OrderManagementBasicSetup } from '../../../../constants';
import { _PurchaseDetail } from '../../inventory-management/(suppliers)/_PurchaseDetail';
import _SettleDeliveryDetail from './_SettleDeliveryDetail';
import _SettleView from './_SettleView';
import { useDeliverySettlementContext } from '@/contexts/useDeliverySettlement';
import { _User } from '@/(___types)';
import { TableSkeletonLoader } from '@/components/shared';

// ... (columns definition remains unchanged)

const columns = [
  {
    key: 'customername',
    header: 'Delivery Person',
    width: '290px',
    render: (_: any, customer: any) => (
      <div className="flex place-items-center gap-2">
        <img
          src="https://cdn.prod.website-files.com/6600e1eab90de089c2d9c9cd/662c092880a6d18c31995e13_66236537d4f46682e079b6ce_Casual%2520Portrait.webp"
          className="w-8 h-8 rounded-full"
          alt="Customer"
        />
        <section className="flex flex-col">
          <span className="text-fade-black text-sm">{customer.name}</span>
          <span className="text-lynch-400 text-sm">ID: {customer._id}</span>
        </section>
      </div>
    ),
  },
  {
    key: 'deliveryCompleted',
    header: 'Delivery Completed',
    render: (_: any, customer: any) => (
      <span>
        {
          customer?.orders.filter(
            (item: any) => item?.orderStatus === 'delivered'
          ).length
        }
      </span>
    ),
  },
  {
    key: 'cashCollected',
    header: 'Cash Collected',
    render: (_: any, customer: any) => (
      <span>Rs. {customer?.cashCollected ?? 0}</span>
    ),
  },
  {
    key: 'cashHandover',
    header: 'Cash Handedover',
    render: (_: any, customer: any) => (
      <span>Rs. {customer?.cashHandover ?? 0}</span>
    ),
  },
  {
    key: 'pendingCash',
    header: 'Pending Cash',
    render: (_: any, customer: any) => (
      <span>Rs. {customer?.cashCollected - customer?.cashHandover}</span>
    ),
  },
];

export const SettleDelivery = () => {
  const {
    _assignRef,
    _setaddpoints,
    _setpoints,
    customerDetails,
    customerDetail,
    isFetching,
    isLoading,
    open,
    openRef,
    pageDetails,
    setOpen,
    setPaginationDetails,
    setcustomerDetail,
  } = useDeliverySettlementContext();

  const [searchTerm, setSearchTerm] = useState('');

  const filteredSettleDelivery = customerDetails?.filter((person) =>
    person?.name?.toLowerCase().includes(searchTerm.toLocaleLowerCase())
  );

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
  };

  return (
    <div className="flex flex-col pl-7 pr-8 gap-6" id="parent">
      <TitleBreadCrumb
        breadcrumbData={OrderManagementBasicSetup().orderListBreadcrumbData}
        title="Delivery Settlement"
      />
      <section className="bg-white rounded-lg shadow-sm" id="table-search">
        <TableSearchHeader
          showfilter={false}
          onSearchChange={handleSearchChange}
        />

        {isFetching || isLoading ? (
          <TableSkeletonLoader />
        ) : (
          <Table
            data={filteredSettleDelivery ?? []}
            columns={columns}
            showView
            viewRow={(row: any) => {
              _setaddpoints(true);
              setcustomerDetail(row);
            }}
            showButton
            onButtonClick={(row: any) => {
              setOpen(true);
              setcustomerDetail(row);
            }}
            buttonTitle="Settle"
            showPagination={true}
            paginationDetails={pageDetails}
            onItemsPerPageChange={(limit) =>
              setPaginationDetails({
                limit: limit,
                currentPage: pageDetails.currentPage,
              })
            }
            onPageChange={(page: number) =>
              setPaginationDetails({
                limit: pageDetails.limit,
                currentPage: page,
              })
            }
          />
        )}
        {_setpoints && (
          <Modal ref={_assignRef} classname="w-[50%] h-[90%]">
            <_SettleView
              onClose={() => _setaddpoints(false)}
              userData={customerDetail ?? undefined}
            />
          </Modal>
        )}
        {open && (
          <Modal ref={openRef} classname="w-[60%] h-[90%] overflow-scroll">
            <_SettleDeliveryDetail
              editData={customerDetail}
              onClose={() => setOpen(false)}
            />
          </Modal>
        )}
      </section>
    </div>
  );
};
