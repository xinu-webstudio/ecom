import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from 'react';
import { useGetOrders } from '@/server-action/api/order';
import { IOrder } from '@/(___types)';
import { TableData } from '@/components/shared/Table';
import { DateFormatter } from '@/utils/DateFormatter';

export interface PaginationDetails {
  currentPage: number;
  limit: number;
  totalCount?: number;
}

export interface OrderContextProps {
  originalOrderList?: IOrder[];
  assignOrderList?: IOrder[];
  setAssignedOrderList?: React.Dispatch<React.SetStateAction<IOrder[]>>;
  pageDetails: PaginationDetails;
  setPaginationDetails: React.Dispatch<React.SetStateAction<PaginationDetails>>;
  showFilter: boolean;
  setShowFilter: React.Dispatch<React.SetStateAction<boolean>>;
  isPending: boolean;
  isFetching: boolean;
  column: {
    key: string;
    header: string;
    width?: string;
    render?: (value: any, row: TableData) => React.ReactNode;
  }[];
}

const AssignedOrderContext = createContext<OrderContextProps | null>(null);

export const AssignedOrderProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [showFilter, setShowFilter] = useState(false);

  const [assignOrderList, setAssignedOrderList] = useState([] as IOrder[]);

  const [paginationDetails, setPaginationDetails] = useState<PaginationDetails>(
    {
      currentPage: 1,
      limit: 10,
    }
  );

  const {
    data: orderData,
    isPending,
    isFetching,
  } = useGetOrders(
    paginationDetails.currentPage,
    paginationDetails.limit,
    'assigned'
  );

  console.log(orderData, 'orderdata');

  const pageDetails = {
    currentPage: paginationDetails.currentPage,
    limit: paginationDetails.limit,
    totalCount: orderData?.getAllOrders.totalCount as number,
  };

  useEffect(() => {
    if (orderData && orderData.getAllOrders.orders.length > 0) {
      setAssignedOrderList(orderData.getAllOrders.orders);
    }
  }, [orderData]);

  const column = [
    {
      key: '_id',
      header: 'Order Id',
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
      key: 'Customer Name',
      header: 'Customer Name',
      width: '90px',
      render: (_: any, data: any) => {
        return <span>{data?.customer?.name}</span>;
      },
    },
    {
      key: 'Order Date',
      header: 'Order Date',
      width: '90px',
      render: (_: any, data: any) => {
        const date = DateFormatter(data?.orderTimeline?.orderCreated);
        return (
          <span>
            {date && !isNaN(date.getTime())
              ? date.toLocaleString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })
              : 'Invalid Date'}
          </span>
        );
      },
    },

    {
      key: 'Delivery Date',
      header: 'Delivery Date',
      width: '90px',
      render: (_: any, data: any) => {
        const rawDate = data?.orderTimeline?.deliveryAssignment ?? '';

        const formattedDate = rawDate
          ? DateFormatter(rawDate)?.toDateString()
          : 'N/A';

        return <span>{formattedDate}</span>;
      },
    },
    {
      key: 'Delivery Personnel',
      header: 'Delivery Personnel',
      width: '90px',
      render: (_: any, data: any) => {
        return <span>{data?.deliveryPerson?.name ?? 'N/A'}</span>;
      },
    },
    {
      key: 'Total Amount',
      header: 'Total Amount',
      width: '90px',
      render: (_: any, data: any) => {
        return <span>{data?.totalAmount}</span>;
      },
    },
    {
      key: 'Status',
      header: 'Status',
      width: '90px',
      render: (_: any, data: any) => {
        return (
          <span className="bg-blue-500 text-white px-2 rounded-md py-1 capitalize">
            {data?.orderStatus ?? 'N/A'}
          </span>
        );
      },
    },
    // { key: 'Feedback Rating', header: 'Feedback Rating', width: '90px' },
  ];

  return (
    <AssignedOrderContext.Provider
      value={{
        originalOrderList: orderData?.getAllOrders.orders,
        assignOrderList,
        setPaginationDetails,
        setAssignedOrderList,
        showFilter,
        setShowFilter,
        isPending,
        isFetching,
        pageDetails,
        column,
      }}
    >
      {children}
    </AssignedOrderContext.Provider>
  );
};

export const useAssignedOrderContext = () => {
  const context = useContext(AssignedOrderContext);
  if (!context) {
    throw new Error('useOrderContext must be used within an OrderProvider');
  }
  return context;
};
