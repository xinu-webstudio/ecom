import { Table } from '@/components/shared';
import MultipleBarChart from '@/components/shared/charts/Multiple-BarChart';

interface propTypes {
  categoryWiseReport: any;
}
export const CategoryReport = ({ categoryWiseReport }: propTypes) => {
  const columns = [
    {
      key: 'category',
      header: 'Category',
      render: (_: any, categoryWise: any) => (
        <span>{categoryWise?.category}</span>
      ),
    },
    {
      key: 'TotalItems',
      header: 'Total Items',
      render: (_: any, categoryWise: any) => (
        <span>{categoryWise?.totalItems}</span>
      ),
    },
    {
      key: 'totalStock',
      header: 'Total Stock',
      render: (_: any, categoryWise: any) => (
        <span>{categoryWise?.totalStock}</span>
      ),
    },
    {
      key: 'lowStockItems',
      header: 'Low Stock Items',
      render: (_: any, categoryWise: any) => (
        <span>{categoryWise?.lowStockItems}</span>
      ),
    },
    {
      key: 'outOfStock',
      header: 'Out Of Stock',
      render: (_: any, categoryWise: any) => (
        <span>{categoryWise?.outOfStockItems}</span>
      ),
    },
  ];

  // Ensure data is structured correctly for the chart
  const chartData1 = Array.isArray(categoryWiseReport?.categoryWise)
    ? categoryWiseReport.categoryWise.map((item: any) => ({
        labelData: item?.category || 'Unknown',
        value: item?.totalStock || 0, // Use Total Stock
      }))
    : [];

  const chartData2 = Array.isArray(categoryWiseReport?.categoryWise)
    ? categoryWiseReport.categoryWise.map((item: any) => ({
        labelData: item?.category || 'Unknown',
        value: item?.lowStockItems || 0, // Use Low Stock Items
      }))
    : [];

  const chartData3 = Array.isArray(categoryWiseReport?.categoryWise)
    ? categoryWiseReport.categoryWise.map((item: any) => ({
        labelData: item?.category || 'Unknown',
        value: item?.outOfStockItems || 0, // Use Out of Stock Items
      }))
    : [];

  return (
    <div className="flex flex-col md:flex-row gap-4 bg-white p-4 w-full">
      <div className="w-full md:w-1/2 overflow-x-auto">
        <Table
          columns={columns}
          data={categoryWiseReport?.categoryWise || []}
          showAction={false}
          showSelectAll={false}
        />
      </div>

      <div className="w-full md:w-1/2">
        <MultipleBarChart
          data1={chartData1}
          data2={chartData2}
          data3={chartData3}
        />
      </div>
    </div>
  );
};
