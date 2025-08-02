import { Table } from '../../../shared';

interface propTypes {
  OrderStatus: any;
}
export const OrderStatus = ({ OrderStatus }: propTypes) => {
  const columns = [
    {
      key: 'status',
      header: 'Status',
      width: '200px',
      render: (_: any, data: any) => {
        return <span>{data?.status}</span>;
      },
    },
    {
      key: 'totalOrders',
      header: 'Total Orders',
      width: '200px',
      render: (_: any, data: any) => {
        return <span>{data?.totalOrders}</span>;
      },
    },
    {
      key: 'percentage',
      header: 'Percentage',
      width: '200px',
      render: (_: any, data: any) => {
        return <span>{data?.percentage.toFixed(2)}%</span>;
      },
    },
  ];

  return (
    <div>
      <Table data={OrderStatus} columns={columns} showAction={false} />
    </div>
  );
};
