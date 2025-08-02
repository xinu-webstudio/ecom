import { useFetchOrderByPayment } from '@/server-action/api/order';
import { Transaction } from '../../components/ui/transaction/Transaction';
import { useState, useEffect } from 'react';

export const TransactionPage = () => {
  const [paginationDetails, setPaginationDetails] = useState({
    page: 1,
    limit: 10,
  });

  const [tab, setTab] = useState('online');

  const handleTabChange = (value: string) => {
    setTab(value);
    setPaginationDetails((prev) => ({ ...prev, page: 1 })); // Reset page on tab change
  };

  const {
    data: paymentInfo,
    isLoading,
    isError,
  } = useFetchOrderByPayment(
    paginationDetails.page,
    paginationDetails.limit,
    tab
  );

  const paginationDetail = {
    currentPage: paginationDetails.page,
    limit: paginationDetails.limit,
    totalCount: paymentInfo?.fetchOrdersByPaymentMethod?.totalCount || 0,
  };

  useEffect(() => {
    console.log('Payment info:', paymentInfo); // Debug
    console.log('Pagination details:', paginationDetails); // Debug
  }, [paymentInfo, paginationDetails]);

  if (isError) {
    return <p>Error loading orders: Something went wrong</p>;
  }

  return (
    <div>
      <Transaction
        data={paymentInfo?.fetchOrdersByPaymentMethod?.orders ?? []}
        tab={tab}
        handleTabChange={handleTabChange}
        isLoading={isLoading}
        paginationDetails={paginationDetail}
        setPaginationDetails={setPaginationDetails}
      />
    </div>
  );
};
