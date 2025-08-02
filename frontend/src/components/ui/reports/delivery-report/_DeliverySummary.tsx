import { useCompletedOrderContext } from '@/contexts/useCompletedOrder';
import { Table } from '../../../shared';
import { DateFormatter } from '@/utils/DateFormatter';
import { IOrder } from '@/(___types)';
import { PaginationDetails } from '@/contexts/useNewOrders';

interface propTypes {
  newOrdersList: IOrder[];
  pageDetails: PaginationDetails;
  setPaginationDetails: React.Dispatch<React.SetStateAction<PaginationDetails>>;
}

export const DeliverySummary = ({
  newOrdersList,
  pageDetails,
  setPaginationDetails,
}: propTypes) => {
  const column = [
    {
      key: '_id',
      header: 'Order Id',
      width: '290px',
      render: (_: any, data: any) => {
        return <span>O-{data?._id?.slice(0, 5)}</span>;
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
      key: 'Total Amount',
      header: 'Total Amount',
      width: '90px',
      render: (_: any, data: any) => {
        return <span>{data?.totalAmount}</span>;
      },
    },
    {
      key: 'Delivery Date',
      header: 'Delivery Date',
      width: '90px',
      render: (_: any, data: any) => {
        const rawDate = data?.orderTimeline?.deliveryCompletion ?? '';

        const formattedDate = rawDate
          ? DateFormatter(rawDate)?.toDateString()
          : 'N/A';

        return <span>{formattedDate}</span>;
      },
    },
    {
      key: 'Time Difference',
      header: 'Time Difference',
      width: '150px',
      render: (_: any, data: any) => {
        const deliveryTime = data?.orderTimeline?.deliveryCompletion
          ? new Date(data.orderTimeline.deliveryCompletion)
          : null;

        const orderTime = data?.orderTimeline?.orderConfirmation
          ? new Date(data.orderTimeline.orderConfirmation)
          : null;

        if (
          !deliveryTime ||
          !orderTime ||
          isNaN(deliveryTime.getTime()) ||
          isNaN(orderTime.getTime())
        ) {
          return <span>N/A</span>;
        }

        let diffInMinutes = Math.round(
          (orderTime.getTime() - deliveryTime.getTime()) / (1000 * 60)
        );

        const days = Math.floor(diffInMinutes / (60 * 24));
        diffInMinutes %= 60 * 24;
        const hours = Math.floor(diffInMinutes / 60);
        const minutes = diffInMinutes % 60;

        let formattedTime = '';
        if (days > 0) formattedTime += `${days} day${days > 1 ? 's' : ''} `;
        if (hours > 0) formattedTime += `${hours} hour${hours > 1 ? 's' : ''} `;
        if (minutes > 0 || formattedTime === '')
          formattedTime += `${minutes} min${minutes > 1 ? 's' : ''}`;

        return <span>{formattedTime.trim()}</span>;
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
    // { key: 'Feedback Rating', header: 'Feedback Rating', width: '90px' },
  ];

  return (
    <div>
      <Table
        columns={column}
        data={newOrdersList}
        showPagination
        showAction={false}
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
  );
};
