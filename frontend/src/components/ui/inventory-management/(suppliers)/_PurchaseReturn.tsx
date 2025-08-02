import { Modal, Table } from '../../../shared';
import { useCallback, useState } from 'react';
import { useOutsideClick } from '../../../../hooks/UseOutsideClick';
import { _PurchaseReturnDetail } from './_PurchaseReturnDetail';

import { useDeletePurchaseReturn } from '@/server-action/api/purchaseReturn';
import { DateFormatter } from '@/utils/DateFormatter';

interface PurchaseReturnListProps {
  purchaseReturnData?: any[];
  isLoading?: boolean;
}

const columns = [
  {
    key: 'supplierName',
    header: 'Supplier Name',
    width: '150px',
    render: (_: any, returnData: any) => {
      return <span>{returnData?.supplier?.name ?? 'N/A'}</span>;
    },
  },
  {
    key: 'originalBillNo',
    header: 'Original Bill No',
    width: '130px',
    render: (_: any, returnData: any) => {
      return <span>{returnData?.originalPurchase?.billNo ?? 'N/A'}</span>;
    },
  },
  {
    key: 'refundAmount',
    header: 'Refund Amount',
    width: '130px',
    render: (_: any, returnData: any) => {
      return (
        <span className="text-red-600 font-semibold">
          {`Rs. ${returnData?.totalRefundAmount?.toFixed(2) ?? '0.00'}`}
        </span>
      );
    },
  },
  {
    key: 'returnDate',
    header: 'Return Date',
    width: '120px',
    render: (_: any, returnData: any) => {
      const date = returnData?.returnDate
        ? DateFormatter(returnData?.returnDate)?.toDateString()
        : DateFormatter(returnData?.createdAt)?.toDateString();
      return <span>{date}</span>;
    },
  },
  {
    key: 'productsCount',
    header: 'Products Returned',
    width: '130px',
    render: (_: any, returnData: any) => {
      const productCount = returnData?.products?.length || 0;
      return (
        <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded-full text-xs">
          {productCount} {productCount === 1 ? 'Product' : 'Products'}
        </span>
      );
    },
  },
  {
    key: 'status',
    header: 'Status',
    width: '100px',
    render: (_: any, returnData: any) => {
      return (
        <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs">
          Returned
        </span>
      );
    },
  },
];

export const _PurchaseReturn = ({
  purchaseReturnData,
  isLoading,
}: PurchaseReturnListProps) => {
  console.log(purchaseReturnData, 'data');
  const [showDetail, setShowDetail] = useState(false);
  const [selectedReturn, setSelectedReturn] = useState<any>(undefined);
  const detailRef = useOutsideClick(() => setShowDetail(false));

  const { mutateAsync: deletePurchase } = useDeletePurchaseReturn();

  const handleViewReturn = useCallback((returnData: any) => {
    setSelectedReturn(returnData);
    setShowDetail(true);
  }, []);

  return (
    <div>
      <Table
        showAction={true}
        showView={true}
        data={purchaseReturnData || []}
        showEdit={false}
        showDelete={true}
        deleteRow={async (row) =>
          await deletePurchase({
            id: row.id,
          })
        }
        columns={columns}
        viewRow={handleViewReturn}
      />

      {showDetail && selectedReturn && (
        <Modal ref={detailRef} classname="h-[85%] w-[80%] overflow-scroll">
          <_PurchaseReturnDetail
            onClose={() => setShowDetail(false)}
            returnData={selectedReturn}
          />
        </Modal>
      )}
    </div>
  );
};
