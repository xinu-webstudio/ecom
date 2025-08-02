import { IProduct } from '@/(___types)';
import { TableData } from '@/components/shared/Table';
import { useProducts } from '@/server-action/api/product';
import { createContext, useContext, useEffect, useState } from 'react';

export interface PaginationDetails {
  currentPage: number;
  limit: number;
  totalCount?: number;
}
interface StockOverviewContextProps {
  originalStockOverViewData?: IProduct[];
  stockOverview?: IProduct[];
  showFilter: boolean;
  setShowFilter: React.Dispatch<React.SetStateAction<boolean>>;
  isPending: boolean;
  setPaginationDetails: React.Dispatch<React.SetStateAction<PaginationDetails>>;
  paginationDetails: PaginationDetails;
  setStockOverview: React.Dispatch<React.SetStateAction<IProduct[]>>;
  pageDetails: PaginationDetails;
  isLoading: boolean;
  singleStockPreview: IProduct | null;
  setSingleStockPreview: React.Dispatch<React.SetStateAction<IProduct | null>>;
  columns: {
    key: string;
    header: string;
    width?: string;
    render?: (value: any, row: TableData) => React.ReactNode;
  }[];
}

export interface PaginationDetails {
  currentPage: number;
  limit: number;
  totalCount?: number;
}

const stockOverviewContext = createContext<StockOverviewContextProps | null>(
  null
);

export const StockOverviewProvier = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [showFilter, setShowFilter] = useState(false);
  const [paginationDetails, setPaginationDetails] = useState<PaginationDetails>(
    {
      currentPage: 1,
      limit: 10,
    }
  );

  const [stockOverview, setStockOverview] = useState([] as IProduct[]);
  const [singleStockPreview, setSingleStockPreview] = useState<IProduct | null>(
    null
  );

  const {
    data: stockOverviewData,
    isPending,
    isLoading,
  } = useProducts(paginationDetails.currentPage, paginationDetails.limit);

  const pageDetails = {
    currentPage: paginationDetails.currentPage,
    limit: paginationDetails.limit,
    totalCount: stockOverviewData?.getAllProducts.totalCount as number,
  };

  useEffect(() => {
    if (
      stockOverviewData &&
      stockOverviewData.getAllProducts.products.length > 0
    ) {
      setStockOverview(stockOverviewData.getAllProducts.products);
    }
  }, [stockOverview, stockOverviewData]);

  const columns = [
    {
      key: 'orderid',
      header: 'Product',
      width: '90px',
      render: (_: any, stock: any) => (
        <div className="flex gap-2 place-items-center">
          <section className="flex flex-col">
            <span className="text-base text-fade-black">
              {stock?.name?.slice(0, 15)}
            </span>
            <span className="text-base text-fade-black">
              {stock.attributes[0]?.value &&
                stock.attributes[1]?.unit &&
                `${stock.attributes[0].value} ${stock.attributes[1].unit}`}
            </span>
          </section>
        </div>
      ),
    },

    {
      key: 'totalStock',
      header: 'Total Stock',
      width: '90px',
      render: (_: any, stock: any) => (
        <span>{stock?.inventoryDetails?.totalStock}</span>
      ),
    },

    {
      key: 'availableStock',
      header: 'Available Stock',
      width: '90px',
      render: (_: any, stock: any) => (
        <span>{stock?.inventoryDetails?.remainingStock}</span>
      ),
    },
    {
      key: 'totalamount',
      header: 'Reorder Point',
      width: '90px',
      render: (_: any, stock: any) => (
        <span>{stock?.inventoryDetails?.reorderPoint}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      width: '90px',
      render: (_: any, data: any) => {
        let status = '';
        const reorderPoint = data?.inventoryDetails?.reorderPoint;
        const remainingStock = data?.inventoryDetails?.remainingStock;
        // const status = reminaingStock - reorderPoint;
        if (reorderPoint !== 0) {
          if (remainingStock > reorderPoint) {
            status = 'In Stock';
          } else if (remainingStock < reorderPoint && remainingStock !== 0) {
            status = 'Low Stock';
          } else {
            status = 'Out of Stock';
          }
        }
        if (reorderPoint === 0) {
          if (remainingStock > 0 && remainingStock < 10) {
            status = 'Low Stock';
          } else if (remainingStock === 0) {
            status = 'Out of Stock';
          } else {
            status = 'In Stock';
          }
        }

        return (
          <span
            className={`px-2 rounded-lg py-1 text-center ${
              status === 'In Stock'
                ? 'bg-fade-green text-parrot'
                : status === 'Low Stock'
                  ? 'bg-purple-200 text-grey-400'
                  : 'bg-fade-orange text-yellow'
            }`}
          >
            {status}
          </span>
        );
      },
    },
  ];

  return (
    <stockOverviewContext.Provider
      value={{
        originalStockOverViewData: stockOverviewData?.getAllProducts.products,
        pageDetails,
        showFilter,
        setShowFilter,
        stockOverview,
        singleStockPreview,
        setSingleStockPreview,
        isPending,
        isLoading,
        setStockOverview,
        setPaginationDetails,
        paginationDetails,
        columns,
      }}
    >
      {children}
    </stockOverviewContext.Provider>
  );
};

export const useStockOverview = () => {
  const context = useContext(stockOverviewContext);
  if (!context) {
    throw new Error(
      'useStockOverview must be used within a StockOverviewProvider'
    );
  }
  return context;
};
