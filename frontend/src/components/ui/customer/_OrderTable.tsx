import { Table } from '../../shared';

// Rename this interface to be more specific to table rows
interface OrderData {
  _id: string;
  orderid: string;
  orderdate: string;
  totalamount: string;
  status: string;
  deliverydate: string;
}

const columns = [
  {
    key: '_id',
    header: 'Order Id',
    width: '90px',
    render: (_: any, data: any) => {
      return <span>O-{data?._id?.slice(0, 5)}</span>;
    },
  },

  {
    key: 'totalAmount',
    header: 'Total Amount',
    width: '90px',
    render: (_: any, data: any) => {
      return <span>Rs. {data?.totalAmount}</span>;
    },
  },

  {
    key: 'status',
    header: 'Status',
    width: '90px',
    render: (_: any, data: any) => (
      <span
        className={`p-1 rounded ${
          data.orderStatus === 'delivered'
            ? 'bg-fade-green text-parrot'
            : data.orderStatus === 'pending'
              ? 'bg-grey-extra text-grey-400'
              : 'bg-[#F87D08] text-white'
        }`}
      >
        {data.orderStatus}
      </span>
    ),
  },
];

// Define props interface for the component

export const _OrderTable = ({ customerData }: { customerData: any }) => {
  return (
    <div className="w-full h-fit bg-white rounded-lg shadow-sm">
      <div className="w-full h-16 p-6 flex flex-row items-center justify-between border-b">
        <h1 className="text-2xl font-bold">Orders</h1>
        {/* <p className="text-[#8695AA] text-xl"></p> */}
      </div>
      <div className="h-[320px] overflow-scroll">
        <Table
          showSelectAll={false}
          showAction={false}
          data={customerData?.orders}
          columns={columns}
        />
      </div>
    </div>
  );
};
