import { Table } from '@/components/shared';

export const ProductWise = ({
  productWiseReport,
}: {
  productWiseReport: any;
}) => {
  const productWiseColumns = [
    {
      key: '',
      header: 'Category',
      render: (_: any, productWise: any) => (
        <span>{productWise?.category}</span>
      ),
    },
    {
      key: '',
      header: 'Brand',
      render: (_: any, productWise: any) => <span>{productWise?.brand}</span>,
    },
    {
      key: '',
      header: 'Product',
      render: (_: any, productWise: any) => <span>{productWise?.product}</span>,
    },
    {
      key: '',
      header: 'Unit Sold',
      render: (_: any, productWise: any) => (
        <span>{productWise?.unitsSold}</span>
      ),
    },
    {
      key: '',
      header: 'Amount',
      render: (_: any, productWise: any) => (
        <span>{productWise?.totalRevenue}</span>
      ),
    },
  ];

  return (
    <div className="flex flex-col rounded bg-white">
      <section className="px-6 py-4">
        <Table
          columns={productWiseColumns}
          data={productWiseReport || []}
          showAction={false}
          showSelectAll={false}
        />
      </section>
    </div>
  );
};
