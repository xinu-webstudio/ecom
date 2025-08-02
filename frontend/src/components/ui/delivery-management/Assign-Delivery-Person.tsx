import { useEffect, useRef, useState } from 'react';
import { BasicDeliveryManagementSetup } from '../../../constants/(delivery-management)/BasicDeliveryManagementSetup';
import {
  Modal,
  Table,
  TableSearchHeader,
  TableSkeletonLoader,
  TitleBreadCrumb,
} from '../../shared';
import { _TwoButtons } from '../../shared/delivery-management/_TwoButton';
import { useOutsideClick } from '../../../hooks/UseOutsideClick';
import { _AddDeliveryPerson } from './(assign-delivery)/_Add-Delivery-Person';
import { IOrder } from '@/(___types)';
import { useDeleteOrder } from '@/server-action/api/order';
import AssignDeliveryFilter from '@/components/shared/filterComponents/AssignDeliveryFilter';
import { useReactToPrint } from 'react-to-print';
import { PrintableOrderReceipt } from '@/pages/order-management/OrderPrint';
import { toast } from 'react-toastify';

interface AssignDeliveryPersonProps {
  data: IOrder[];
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
  isLoading: boolean;
}

export const AssignDeliveryPerson = ({
  data,
  paginationDetails,
  setPaginationDetails,
  isLoading,
}: AssignDeliveryPersonProps) => {
  const { AssignDeliveryPersonBreadCrumbDetails } =
    BasicDeliveryManagementSetup();
  const { mutate: deleteOrder } = useDeleteOrder();
  const [showFilter, setShowFilter] = useState(false);

  // Local state for data
  const [assigndata, setAssigndata] = useState<IOrder[]>([]);

  // Flatten data to include customerName for filtering
  useEffect(() => {
    const flattenedData = data.map((order) => ({
      ...order,
      customerName: order.customer?.name || '', // Add customerName field
    }));
    console.log('Flattened data:', flattenedData); // Debug
    setAssigndata(flattenedData);
  }, [data]);

  const handleDeleteOrder = (id: string) => {
    deleteOrder(id);
  };

  const [assignDeliveryPerson, setAssignDeliveryPerson] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<IOrder | null>(null);

  const column = [
    {
      key: '_id',
      header: 'Order Id',
      render: (_: any, data: any) => {
        const orderID = data?._id?.slice(
          data?._id?.length - 5,
          data?._id?.length
        );
        return <span>o-{orderID}</span>;
      },
    },
    {
      key: 'customerName',
      header: 'Customer Name',
      render: (_: any, data: any) => {
        return <span>{data?.customer?.name || 'N/A'}</span>;
      },
    },
    {
      key: 'totalAmount',
      header: 'Total Amount',
      render: (_: any, data: any) => {
        return <span>Rs.{data?.totalAmount || 0}</span>;
      },
    },
    {
      key: 'deliveryAddress',
      header: 'Delivery Address',
      render: (_: any, data: any) => {
        const address = data?.shippingAddress?.address || '';
        const words = address.split(' ');
        const firstLine = words.slice(0, 4).join(' ');
        const secondLine = words.slice(4, 8).join(' ');
        const thirdLine = words.slice(8, 12).join('');
        const fourthLine = words.slice(12, 16).join('');
        return (
          <span>
            {firstLine} <br /> {secondLine} <br />
            {thirdLine} <br />
            {fourthLine}
          </span>
        );
      },
    },
    {
      key: 'deliveryDate',
      header: 'Delivery Date',
      render: (_: any, data: any) => {
        return <span>Pending</span>;
      },
    },
  ];

  const [assignDelivery, setAssignDelivery] = useState(false);
  const assignRef = useOutsideClick(() => setAssignDelivery(false));
  const assignDeliveryRef = useOutsideClick(() =>
    setAssignDeliveryPerson(false)
  );

  const contentRef = useRef<HTMLDivElement>(null);

  const print = useReactToPrint({
    contentRef,
  });

  const handlePrint = (row: any) => {
    setSelectedOrder(row as IOrder);
    setTimeout(() => {
      print();
    }, 100);
  };

  return (
    <div className="flex flex-col pl-7 pr-8 gap-6">
      <TitleBreadCrumb
        title="Assign Delivery Person"
        breadcrumbData={AssignDeliveryPersonBreadCrumbDetails}
      />
      <section className="flex place-self-end">
        {/* <_TwoButtons
          onFirstButtonClick={() => setAssignDelivery(true)}
          secondButtonTitle="Assign Delivery"
          secondButtonBg="#2275FC"
          secondButtonTitleColor="#fcfcfc"
          onSecondButtonClick={() => {
            if (!selectedOrder) {
              toast.warn('Please select an order first!');
              return;
            }
            setAssignDelivery(true);
          }}
        /> */}
      </section>
      <div className="hidden print:block">
        <PrintableOrderReceipt
          ref={contentRef}
          order={selectedOrder as IOrder}
        />
      </div>

      <section className="bg-white rounded-t shadow-sm -mb-6">
        <TableSearchHeader
          onFilterClick={() => setShowFilter(!showFilter)}
          filterKey="customerName"
          originalData={data.map((order) => ({
            ...order,
            customerName: order.customer?.name || '',
          }))} // Pass flattened data
          setFilteredData={setAssigndata}
          setPagination={setPaginationDetails}
          placeHolder="Search by Customer Name..."
        />
        {showFilter && (
          <AssignDeliveryFilter
            assignDeliveryList={data}
            setNewDeliveryList={setAssigndata}
            setPaginationDetails={setPaginationDetails}
          />
        )}
      </section>
      {isLoading ? (
        <TableSkeletonLoader />
      ) : (
        <Table
          columns={column}
          data={assigndata}
          showAction
          showButton
          buttonTitle="Assign"
          showDelete
          deleteRow={(row) => handleDeleteOrder(row?._id)}
          onButtonClick={(row) => {
            setAssignDeliveryPerson(true);
            setSelectedOrder(row);
          }}
          onRowSelect={(row) => {
            setSelectedOrder(row as any);
          }}
          showPrint={true}
          printAction={(row) => handlePrint(row)}
          showPagination
          paginationDetails={{
            currentPage: paginationDetails.currentPage,
            limit: paginationDetails.limit,
            totalCount: paginationDetails.totalCount,
          }}
          onItemsPerPageChange={(limit) =>
            setPaginationDetails((prev) => ({
              ...prev,
              limit,
              page: 1, // Reset to first page on limit change
            }))
          }
          onPageChange={(page) =>
            setPaginationDetails((prev) => ({
              ...prev,
              page,
            }))
          }
        />
      )}

      {assignDelivery && selectedOrder && (
        <Modal ref={assignRef} classname="w-[35%] h-[450px] overflow-scroll">
          <_AddDeliveryPerson
            buttonTitle="Submit"
            onCancel={() => setAssignDelivery(false)}
            title="Assign Delivery Person"
            orderDetails={selectedOrder}
          />
        </Modal>
      )}

      {assignDeliveryPerson && (
        <Modal ref={assignDeliveryRef} classname="h-[550px] overflow-scroll">
          <_AddDeliveryPerson
            title="Assign Delivery Person"
            buttonTitle="Submit"
            onCancel={() => setAssignDeliveryPerson(false)}
            orderDetails={selectedOrder}
          />
        </Modal>
      )}
    </div>
  );
};
