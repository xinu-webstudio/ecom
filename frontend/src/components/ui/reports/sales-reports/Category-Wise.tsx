import { Table } from '@/components/shared';
import { Donought } from '@/components/shared/charts/Donught';

export const CategoryWise = ({ categoryWise }: { categoryWise: any }) => {
  const columns = [
    {
      key: 'category',
      header: 'Category',
      render: (_: any, categoryWise: any) => (
        <span>{categoryWise?.category}</span>
      ),
    },
    {
      key: 'totalOrders',
      header: 'Total Orders',
      render: (_: any, categoryWise: any) => (
        <span>{categoryWise?.totalOrders}</span>
      ),
    },
    {
      key: 'totalRevenue',
      header: 'Revenue',
      render: (_: any, categoryWise: any) => (
        <span>{categoryWise?.totalRevenue}</span>
      ),
    },
    {
      key: 'percentageShare',
      header: 'Percentage Share',
      render: (_: any, categoryWise: any) => (
        <span>{categoryWise?.percentageShare?.toFixed(2)}%</span>
      ),
    },
  ];

  const transformedData = Array.isArray(categoryWise)
    ? categoryWise.map((item: any) => ({
        labelData: item?.category || 'Unknown',
        value: Math.floor(item?.percentageShare * 100) / 100,
      }))
    : [];
  return (
    <div className="flex flex-col p-4 justify-between bg-white rounded-b gap-6">
      <section className="flex  items-start">
        <div className="flex-1">
          <Table
            columns={columns}
            data={categoryWise || []}
            showAction={false}
          />
        </div>
        <div className="flex-shrink-0">
          <Donought data={transformedData} width={500} height={400} />
        </div>
      </section>
    </div>
  );
};
