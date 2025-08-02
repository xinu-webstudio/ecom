import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import { useCategories } from '@/server-action/api/category';
import { IOrder } from '@/(___types)';
import { PaginationDetails } from './useNewOrders';
import { useGetOrders } from '@/server-action/api/order';

interface TransactionContextType {
  orderDetails: IOrder[] | null;
  orderDetail: IOrder | null;
  setOrderDetail: React.Dispatch<React.SetStateAction<IOrder | null>>;

  setOrderDetails: React.Dispatch<React.SetStateAction<IOrder[] | null>>;
  showModal: boolean;
  setShowModal: React.Dispatch<React.SetStateAction<boolean>>;
  isLoading: boolean;
  isFetching: boolean;
  pageDetails: PaginationDetails;
  setPaginationDetails: React.Dispatch<React.SetStateAction<PaginationDetails>>;
}

const TransactionVerifyContext = createContext<TransactionContextType | null>(
  null
);

export const TransactionVerifyProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [showModal, setShowModal] = useState(false);

  const [orderDetails, setOrderDetails] = useState<IOrder[] | null>(null);

  const [orderDetail, setOrderDetail] = useState<IOrder | null>(null);

  const [paginationDetails, setPaginationDetails] = useState<PaginationDetails>(
    {
      currentPage: 1,
      limit: 10,
    }
  );

  const {
    data: orderData,
    isFetching,
    isLoading,
  } = useGetOrders(
    paginationDetails.currentPage,
    paginationDetails.limit,
    '',
    '',
    'unverified'
  );

  const pageDetails = {
    currentPage: paginationDetails.currentPage,
    limit: paginationDetails.limit,
    totalCount: orderData?.getAllOrders.totalCount as number,
  };

  useEffect(() => {
    if (orderData && orderData.getAllOrders.orders.length > 0) {
      setOrderDetails(orderData.getAllOrders.orders);
    }
  }, [orderData]);

  return (
    <TransactionVerifyContext.Provider
      value={{
        isFetching,
        isLoading,
        orderDetail,
        orderDetails,
        pageDetails,
        setOrderDetail,
        setOrderDetails,
        setPaginationDetails,
        showModal,
        setShowModal,
      }}
    >
      {children}
    </TransactionVerifyContext.Provider>
  );
};

export const useTransactionVerify = () => {
  const context = useContext(TransactionVerifyContext);
  if (!context) {
    throw new Error(
      'Transaction verify must be used within a CategoryProvider'
    );
  }
  return context;
};
