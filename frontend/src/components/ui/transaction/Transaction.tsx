import { Icon } from '@iconify/react/dist/iconify.js';
import { useEffect, useState } from 'react';
import { TransactionType } from '../../../(___types)/transaction/_type-transactions';
import { transactionBasicSetup } from '../../../constants';
import {
  SideModal,
  Table,
  TableSearchHeader,
  TableSkeletonLoader,
  Text,
  TitleBreadCrumb,
} from '../../shared';
import { TableData } from '../../shared/Table';
import TransactionDetailDialog from './dialog/TransactionDetailDialog';
import { IOrder } from '@/(___types)';
import DigitalPayment from '@/components/shared/filterComponents/DigitalPaymentFilter';

type TTransactionType = TableData<TransactionType>;

interface TransactionPropTypes {
  tab: string;
  handleTabChange: (value: string) => void;
  data: IOrder[];
  isLoading: boolean;
  paginationDetails: {
    currentPage: number;
    limit: number;
    totalCount: number;
  };
  setPaginationDetails: React.Dispatch<
    React.SetStateAction<{
      page: number;
      limit: number;
    }>
  >;
}

export const Transaction = ({
  tab,
  handleTabChange,
  data,
  isLoading,
  paginationDetails,
  setPaginationDetails,
}: TransactionPropTypes) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedView, setSelectedView] = useState<TTransactionType | null>(
    null
  );
  const [showFilter, setShowFilter] = useState(false);
  const [sdata, setData] = useState<IOrder[]>([]);

  // Flatten data and reset on tab or data change
  useEffect(() => {
    const flattenedData = data.map((order) => ({
      ...order,
      customerName: order.customer?.name || '',
    }));
    console.log('Flattened data:', flattenedData); // Debug
    setData(flattenedData);
  }, [data, tab]);

  const transactionTableColumn = [
    {
      key: '_id',
      header: 'Order Id',
      width: '290px',
      render: (_: any, data: any) => {
        const orderID = data?._id?.slice(-5);
        return <span>O-{orderID}</span>;
      },
    },
    {
      key: 'customerName',
      header: 'Customer Name',
      width: 'auto',
      render: (_: any, data: any) => {
        return <span>{data?.customer?.name || 'N/A'}</span>;
      },
    },
    {
      key: 'orderDate',
      header: 'Order Date',
      width: 'auto',
      render: (_: any, data: any) => {
        return (
          <span>
            {data?.orderTimeline?.orderCreated
              ? new Date(data.orderTimeline.orderCreated).toLocaleDateString()
              : 'N/A'}
          </span>
        );
      },
    },
    {
      key: 'totalAmount',
      header: 'Total Amount',
      width: 'auto',
      render: (_: any, data: any) => {
        return <span>Rs.{data?.totalAmount || 0}</span>;
      },
    },
    {
      key: 'orderStatus',
      header: 'Status',
      width: 'auto',
      render: (_: any, OrdersListItem: any) => (
        <div
          className={`px-2 rounded-lg py-1 text-center ${
            OrdersListItem.orderStatus === 'success'
              ? 'bg-fade-green text-parrot rounded'
              : OrdersListItem.orderStatus === 'pending'
                ? 'bg-grey-extra rounded text-grey-400'
                : 'bg-fade-orange rounded text-orange'
          }`}
        >
          {OrdersListItem.orderStatus || 'N/A'}
        </div>
      ),
    },
  ];

  const tabOptions = [
    {
      label: 'Cash Payment',
      value: 'cash',
      icon: 'solar:dollar-linear',
    },
    {
      label: 'Digital Payment',
      value: 'online',
      icon: 'solar:wallet-outline',
    },
  ];

  return (
    <div className="flex flex-col pl-8 pr-8 gap-6" id="parent">
      <TitleBreadCrumb
        title="Transaction"
        breadcrumbData={transactionBasicSetup().transactionBreadcrumbData}
      />
      <section className="bg-white rounded-lg shadow-sm" id="table-search">
        <DynamicTabs
          tabOptions={tabOptions}
          value={tab}
          handleTabChange={handleTabChange}
        />
        <TableSearchHeader
          onFilterClick={() => setShowFilter((prev) => !prev)}
          filterKey="customerName"
          originalData={data.map((order) => ({
            ...order,
            customerName: order.customer?.name || '',
          }))}
          setFilteredData={setData}
          setPagination={setPaginationDetails}
          placeHolder="Search by Customer Name..."
        />
        {showFilter && (
          <DigitalPayment
            originalTransaction={data}
            setNewTransactionData={setData}
            setPaginationDetails={setPaginationDetails}
          />
        )}

        <section>
          {isLoading ? (
            <TableSkeletonLoader />
          ) : (
            <Table
              columns={transactionTableColumn}
              data={sdata}
              showView
              viewRow={(row) => {
                setIsOpen(true);
                setSelectedView(row as any);
              }}
              showPagination
              paginationDetails={{
                currentPage: paginationDetails.currentPage,
                limit: paginationDetails.limit,
                totalCount: paginationDetails.totalCount,
              }}
              onItemsPerPageChange={(limit) => {
                console.log('Changing limit to:', limit);
                setPaginationDetails((prev) => ({
                  ...prev,
                  limit,
                  page: 1,
                }));
              }}
              onPageChange={(page) => {
                console.log('Changing page to:', page);
                setPaginationDetails((prev) => ({
                  ...prev,
                  page,
                }));
              }}
            />
          )}
          <SideModal isOpen={isOpen} onClose={() => setIsOpen(false)}>
            <TransactionDetailDialog
              transaction={selectedView}
              tab={tab}
              onClose={() => setIsOpen(false)}
            />
          </SideModal>
        </section>
      </section>
    </div>
  );
};

export const DynamicTabs = ({
  tabOptions,
  value,
  handleTabChange,
}: {
  tabOptions?: any;
  value?: any;
  handleTabChange?: any;
}) => {
  return (
    <section className="flex place-items-center gap-6 border border-grey-cadet-blue bg-white">
      {tabOptions?.map((tab: any, idx: number) => (
        <div
          onClick={() => handleTabChange(tab.value)}
          key={idx}
          className={`flex items-center cursor-pointer p-4 gap-2 ${
            tab.value === value ? 'border-blue-500 border-b-2' : 'border-none'
          }`}
        >
          <Icon
            fontSize={25}
            icon={tab.icon}
            color={tab.value === value ? '#2275FC' : '#454545'}
          />
          <Text
            size="body-sm-lg"
            variant={tab.value === value ? 'primary-blue' : 'grey-600'}
          >
            {tab.label}
          </Text>
        </div>
      ))}
    </section>
  );
};
