import {
  HeaderOptions,
  Table,
  TableSearchHeader,
  TableSkeletonLoader,
  TitleBreadCrumb,
} from '../../shared';
import { FrontendRoutes, OrderManagementBasicSetup } from '../../../constants';
import { useCompletedOrderContext } from '@/contexts/useCompletedOrder';
import { useEffect, useState } from 'react';
import CompletedOrderFilter from '@/components/shared/filterComponents/CompletedOrderFilter';
import { useNavigate } from 'react-router-dom';
import { DateFormatter } from '@/utils/DateFormatter';
import { PDFDownloadLink } from '@react-pdf/renderer';
import { OrderPdfDocument } from '@/components/shared/pdf/CompletedOrdersPdf';
import { useDeleteOrder } from '@/server-action/api/order';

export const CompletedOrders = () => {
  const {
    column,
    isFetching,
    isPending,
    newOrdersList,
    pageDetails,
    setPaginationDetails,
  } = useCompletedOrderContext();
  const nav = useNavigate();
  const [showFilter, setShowFilter] = useState(false);
  const [filteredOrders, setFilteredOrders] = useState(newOrdersList);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    setFilteredOrders(newOrdersList);
  }, [newOrdersList]);

  const filtredCompletedOrders = filteredOrders?.filter((completedOrder) =>
    completedOrder?.customer?.name
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const totalRevenue = newOrdersList?.reduce(
    (total, order) => total + order.totalAmount,
    0
  );

  const csvDataGenerator = newOrdersList?.map((order) => {
    const dateFormatter = DateFormatter(order?.orderTimeline?.orderCreated);
    const orderID = order?._id?.slice(
      order?._id?.length - 5,
      order?._id?.length
    );
    return {
      orderId: `O-${orderID}`,
      OrderStatus: order?.orderStatus,
      customerName: order?.customer?.name,
      customerEmail: order?.customer?.email ?? 'N/A',
      customerPhone: order?.customer?.phone ?? 'N/A',
      billingAddress:
        order?.billingAddress?.address ??
        order?.billingAddress?.landmark ??
        'N/A',
      shippingAddress:
        order?.shippingAddress?.address ??
        order?.shippingAddress?.landmark ??
        'N/A',
      paymentStatus: order?.paymentStatus ?? 'N/A',
      totalAmount: `Rs. ${order?.totalAmount}`,
      paymentMethod: order?.transactionDetails?.paymentMethod,
      deliveryPerson: order?.deliveryPerson?.name,
      totalProductsOrdered: order?.orderedProducts?.length,
      orderDate: dateFormatter,
    };
  });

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
        breadcrumbData={
          OrderManagementBasicSetup().completedOrdersBreadcrumbData
        }
        title="Completed Orders"
      />

      <HeaderOptions
        secondButtonIcon="fontisto:export"
        secondButtonTitle="Export all order"
        tableData={csvDataGenerator}
        showSecondButton
        canExportCSV
        canDownload
        pdfDownloader={
          <PDFDownloadLink
            document={
              <OrderPdfDocument
                orders={csvDataGenerator.map((order: any) => ({
                  ...order,
                  orderDate:
                    typeof order.orderDate === 'object' &&
                    order.orderDate instanceof Date
                      ? order.orderDate.toISOString()
                      : order.orderDate,
                }))}
                companyName={'Bhansamart'}
                companyAddress={'Kathmandu, Nepal'}
                generatedDate={new Date().toISOString()}
                totalAmount={totalRevenue}
              />
            }
            fileName="order-report.pdf"
          >
            {({ blob, url, loading, error }) => (
              <div className="px-6 text-nowrap py-2 hover:bg-gray-50 cursor-pointer text-sm">
                {loading ? 'Generating PDF...' : 'Download PDF'}
              </div>
            )}
          </PDFDownloadLink>
        }
      />

      <section className="bg-white rounded-lg shadow-sm" id="table-search">
        <TableSearchHeader
          onFilterClick={() => setShowFilter((prev) => !prev)}
          onSearchChange={handleSearchChange}
        />
        {showFilter && (
          <CompletedOrderFilter
            originalOrder={newOrdersList}
            setOrder={setFilteredOrders}
            setPaginationDetails={setPaginationDetails}
          />
        )}

        {isPending || isFetching ? (
          <TableSkeletonLoader />
        ) : (
          <div className="p-4">
            <Table
              columns={column}
              data={filtredCompletedOrders}
              showView
              viewRow={(row: any) =>
                nav(`${FrontendRoutes.ORDERTRACKING}/${row._id}?from=completed`)
              }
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
};
