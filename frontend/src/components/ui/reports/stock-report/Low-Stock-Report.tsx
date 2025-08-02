import { Table } from '@/components/shared';


interface propTypes {
  lowStockWiseReport: any;
}
export const LowStockReport = ({ lowStockWiseReport }: propTypes) => {
  // const { data: lowStockWiseReport } = useLowStockWiseReport();
  console.log(
    lowStockWiseReport?.map(
      (item: any) => item?.inventoryDetails?.remainingStock
    )
  );
  console.log(lowStockWiseReport, 'low');
  const column = [
    {
      key: 'product',
      header: 'Product Name',
      render: (_: any, lowStockWise: any) => (
        <span>{lowStockWise?.name ?? 'N/A'}</span>
      ),
    },
    {
      key: 'currentStock',
      header: 'Current Stock',
      render: (_: any, lowStockWise: any) => (
        <span>{lowStockWise?.inventoryDetails?.remainingStock ?? 'N/A'}</span>
      ),
    },
    {
      key: 'minimumStock',
      header: 'Minimum Stock',
      render: (_: any, lowStockWise: any) => (
        <span>{lowStockWise?.inventoryDetails?.reorderPoint ?? 'N/A'}</span>
      ),
    },
    {
      key: 'totalStock',
      header: 'Total Stock',
      render: (_: any, lowStockWise: any) => (
        <span>{lowStockWise?.inventoryDetails?.totalStock ?? 'N/A'}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (_: any, lowStockWise: any) => {
        const remainingStock =
          lowStockWise?.inventoryDetails?.remainingStock ?? 0;
        const reorderPoint = lowStockWise?.inventoryDetails?.reorderPoint ?? 0;

        let statusText = 'In Stock';

        if (remainingStock === 0) {
          statusText = 'Out of Stock';
        } else if (remainingStock < reorderPoint) {
          statusText = 'Low Stock';
        }

        return (
          <span
            className={` ${statusText === 'Out of Stock' ? 'text-red-500' : statusText === 'Low Stock' ? 'text-orange-500' : 'text-green-500'}`}
          >
            {statusText}
          </span>
        );
      },
    },
  ];

  return (
    <div className="flex flex-col  bg-white p-4">
      <Table
        columns={column}
        data={lowStockWiseReport || []}
        showAction={false}
        showSelectAll={false}
      />
      {/* <MultipleBarChart data1={[lowStockItem1]} /> */}
    </div>
  );
};
