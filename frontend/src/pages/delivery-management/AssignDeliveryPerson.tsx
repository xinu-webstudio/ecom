import { useGetOrders } from '@/server-action/api/order';
import { AssignDeliveryPerson } from '../../components';
import { useState } from 'react';

export const AssignDeliveryPersonPage = () => {
  const [paginationDetails, setPaginationDetails] = useState({
    page: 1,
    limit: 10,
  });

  const {
    data: ordersData,
    isLoading,
    error,
  } = useGetOrders(
    paginationDetails.page,
    paginationDetails.limit,
    'confirmed',
    'unassigned'
  );

  const paginationDetail = {
    currentPage: paginationDetails.page,
    limit: paginationDetails.limit,
    totalCount: ordersData?.getAllOrders?.totalCount || 0, // Fallback to 0
  };

  if (error) {
    return <div>Error: {error.message}</div>;
  }

  return (
    <div>
      <AssignDeliveryPerson
        data={ordersData?.getAllOrders?.orders ?? []} // Ensure empty array
        paginationDetails={paginationDetail}
        setPaginationDetails={setPaginationDetails} // Pass setter
        isLoading={isLoading}
      />
    </div>
  );
};
