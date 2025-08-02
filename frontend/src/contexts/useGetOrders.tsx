import { useGetOrders } from '@/server-action/api/order';
import { PaginationDetails } from './useNewOrders';

interface propTypes {
  paginationDetails: PaginationDetails;
}

export const useFetchGetOrders = ({ paginationDetails }: propTypes) => {
  const {
    data: orderData,
    isPending,
    isFetching,
  } = useGetOrders(
    paginationDetails.currentPage,
    paginationDetails.limit,
    'delivered'
  );

  return {
    orderData,
    isPending,
    isFetching,
  };
};
