import { Icon } from '@iconify/react/dist/iconify.js';
import { transactionBasicSetup } from '../../../constants';
import {
  SideModal,
  Table,
  TableSearchHeader,
  TableSkeletonLoader,
  Text,
  TitleBreadCrumb,
} from '../../shared';
import TransactionVerifyDialog from './dialog/TransactionVerifyDialog';
import { useTransactionVerify } from '@/contexts/useTransactionVerify';
import { IOrder } from '@/(___types)';
import { useState } from 'react';

export const TransactionVerify = () => {
  const {
    isFetching,
    isLoading,
    orderDetail,
    orderDetails,
    pageDetails,
    setOrderDetail,
    setPaginationDetails,
    setShowModal,
    showModal,
  } = useTransactionVerify();

  const transactionTableColumn = [
    {
      key: 'transactionId',
      header: 'Transaction ID',
      width: '290px',
      render: (_: any, data: any) => {
        return <span>T-{data?.transactionDetails?.transactionId}</span>;
      },
    },
    {
      key: 'orderId',
      header: 'Order ID',
      width: '290px',
      render: (_: any, data: any) => {
        const orderID = data?._id?.slice(
          data?._id?.length - 5,
          data?._id?.length
        );
        return <span>O-{orderID}</span>;
      },
    },
    {
      key: 'customername',
      header: 'Customer Name',
      width: '90px',
      render: (_: any, data: any) => {
        return <span>{data?.customer?.name}</span>;
      },
    },
    {
      key: 'totalAmount',
      header: 'Total Amount',
      width: '90px',
    },
    {
      key: 'status',
      header: 'Status',
      width: '90px',
      render: (_: any, OrdersListItem: any) => (
        <div
          className={`px-2 rounded-lg py-1 text-center bg-red-400 ${
            OrdersListItem.orderStatus === 'success'
              ? 'bg-fade-green text-parrot rounded'
              : OrdersListItem.orderStatus === 'pending'
                ? 'bg-grey-extra rounded text-grey-400'
                : 'bg-fade-orange rounded text-orange '
          }`}
        >
          {OrdersListItem.orderStatus}
        </div>
      ),
    },
  ];

  const [searchTerm, setSearchTerm] = useState('');
  const filteredVerifyTransaction = orderDetails?.filter(
    (verifyTrans) =>
      verifyTrans?.customer?.name
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      verifyTrans?.transactionDetails?.transactionId
        ?.toLowerCase()
        .includes(searchTerm?.toLowerCase())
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
  return (
    <div className="flex flex-col pl-8 pr-8 gap-6" id="parent">
      <TitleBreadCrumb
        title="Verify Digital Payment"
        breadcrumbData={transactionBasicSetup().transactionBreadcrumbData}
      />
      {/* <HeaderOptions
        secondButtonIcon="fontisto:export"
        secondButtonTitle="Export all order"
        canDownload={true}
        canExportCSV={true}
        tableData={pendingTransactionList ?? pendingTransactionList}
        transactionTableColumn={
          transactionTableColumn ?? transactionTableColumn
        }
      /> */}
      <section className="bg-white rounded-lg shadow-sm" id="table-search">
        {/* <DynamicTabs tabOptions={tabOptions} value={tab} handleTabChange={handleTabChange} /> */}
        <TableSearchHeader
          onSearchChange={handleSearchChange}
          showfilter={false}
        />

        {isFetching || isLoading ? (
          <TableSkeletonLoader />
        ) : (
          <div>
            <Table
              columns={transactionTableColumn}
              data={filteredVerifyTransaction ?? []}
              showButton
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
              buttonTitle="Verify"
              onButtonClick={(row: IOrder) => {
                setShowModal(true);
                setOrderDetail(row);
              }}
            />

            <SideModal isOpen={showModal} onClose={() => setShowModal(false)}>
              <TransactionVerifyDialog
                setIsOpen={setShowModal}
                transaction={orderDetail ?? ({} as IOrder)}
              />
            </SideModal>
          </div>
        )}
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
    <section className="flex place-items-center  gap-6 border border-grey-cadet-blue bg-white  ">
      {tabOptions?.map((tab: any, idx: number) => {
        return (
          <div
            onClick={() => handleTabChange(tab.value)}
            key={idx}
            className={`flex items-center cursor-pointer  p-4 gap-2  ${
              tab.value === value ? 'border-blue-500 border-b-2' : 'border-none'
            }`}
          >
            <Icon
              fontSize={25}
              icon={tab.icon}
              // color={`${nav.path === url.pathname ? '#2275FC' : '#454545'}`}
              // color={'#454545'}
              color={`${tab.value == value ? '#2275FC' : '#454545'}`}
            />
            <Text
              size="body-sm-lg"
              variant={`${tab.value == value ? 'primary-blue' : 'grey-600'}`}
            >
              {tab.label}
            </Text>
          </div>
        );
      })}
    </section>
  );
};
