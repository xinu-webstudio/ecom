import { Modal, SideModal, Table } from '../../../shared';
import { useCallback, useState } from 'react';
import { useOutsideClick } from '../../../../hooks/UseOutsideClick';
import { _PurchaseDetail } from './_PurchaseDetail';
import AddPurchase from './AddPurchase';
import { useDeletePurchase } from '@/server-action/api/purchase';
import { IPurchase } from '@/(___types)/_type-purchase';
import { DateFormatter } from '@/utils/DateFormatter';

interface PurchaseListProps {
  purchaseData?: IPurchase[];
  isLoading?: boolean;
}

const columns = [
  {
    key: 'invoice',
    header: 'Invoice No',
    width: '150px',
    render: (_: any, supplierData: any) => {
      return <span>{supplierData?.billNo ?? 'none'}</span>;
    },
  },
  {
    key: 'supplierName',
    header: 'Supplier Name',
    width: '150px',
    render: (_: any, supplierData: any) => {
      return <span>{supplierData?.supplier?.name ?? 'none'}</span>;
    },
  },
  {
    key: 'price',
    header: 'Total Price',
    width: '150px',
    render: (_: any, supplierData: any) => {
      return (
        <span>{`Rs. ${supplierData?.totalAmount?.toFixed(2) ?? 'N/A'}`}</span>
      );
    },
  },
  {
    key: 'price',
    header: 'Paid Amount',
    width: '150px',
    render: (_: any, supplierData: any) => {
      return <span>{`Rs. ${supplierData?.paid?.toFixed(2) ?? 'N/A'}`}</span>;
    },
  },
  {
    key: 'price',
    header: 'Due Price',
    width: '150px',
    render: (_: any, supplierData: any) => {
      let totalCostPrice = supplierData?.totalAmount;
      let totalPaidAmount = supplierData?.paid;

      const remainingPrice = totalCostPrice - totalPaidAmount;

      console.log(remainingPrice, 'remains');
      return <span>{`Rs. ${remainingPrice?.toFixed(2) ?? 'N/A'}`}</span>;
    },
  },
  {
    key: 'date',
    header: 'Purchase Date',
    width: '150px',
    render: (_: any, supplierData: any) => {
      return (
        <span>
          {DateFormatter(supplierData?.createdAt)?.toDateString() ?? 'none'}
        </span>
      );
    },
  },
  {
    key: 'quantity',
    header: 'Quantity',
    width: '150px',
    render: (_: any, supplierData: any) => {
      let totalQuantity = 0;
      supplierData?.products?.forEach((product: any) => {
        if (product?.attributes?.length > 0) {
          totalQuantity += product.attributes.reduce(
            (acc: any, attr: any) => acc + (attr.quantity || 0),
            0
          );
        } else {
          totalQuantity += product?.quantity || 0;
        }
      });

      return <span>{totalQuantity || 'none'}</span>;
    },
  },
];

export const _Purchase = ({ purchaseData, isLoading }: PurchaseListProps) => {
  const [_setpoints, _setaddpoints] = useState(false);
  const [_removepoints, _setremovepoints] = useState(false);
  const _assignRef = useOutsideClick(() => _setaddpoints(false));
  const [selectedView, setSelectedView] = useState();
  const [isOpen, setIsOpen] = useState(false);
  const _updateRef = useOutsideClick(() => setIsOpen(false));
  const [editData, setEditData] = useState<IPurchase | undefined>(undefined);

  const { mutateAsync: deletePurchase } = useDeletePurchase();
  const handleDelete = useCallback(
    (id: string) => {
      deletePurchase(
        { id },
        {
          onSuccess: () => ({}),
          onError: () => ({}),
        }
      );
    },
    [deletePurchase]
  );

  console.log(purchaseData, 'purchase');

  return (
    <div>
      <Table
        showAction={true}
        showView={true}
        data={purchaseData || []}
        showEdit
        editRow={(row) => {
          setIsOpen(true);
          const products = row?.products?.map((prod: any) => ({
            ...prod,
            product: prod?.product?.name,
            productId: prod?.product?._id,
          }));
          const toSend = {
            ...row,
            products: products,
          };
          console.log(toSend, 'selected');
          setEditData(toSend);
        }}
        showDelete
        deleteRow={(row) => handleDelete(row._id)}
        columns={columns}
        // viewRow={(row) => nav(`${FrontendRoutes.STOCK_DETAILS}/${row._id || ""}`)}
        viewRow={(row: any) => {
          _setaddpoints(true);

          setSelectedView(row);
        }}
      />

      {_setpoints && (
        <Modal ref={_assignRef} classname="h-[80%] w-[70%] overflow-scroll">
          <_PurchaseDetail
            onClose={() => _setaddpoints(false)}
            data={selectedView}
          />
        </Modal>
      )}
      {isOpen && (
        <Modal ref={_updateRef} classname="h-[80%] w-[70%] overflow-scroll">
          <AddPurchase editData={editData} setIsOpen={() => setIsOpen(false)} />
        </Modal>
      )}
    </div>
  );
};
