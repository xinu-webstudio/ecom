import { AssignedOrder } from '@/components/ui/order-management/AssignedOrder';
import { AssignedOrderProvider } from '@/contexts/useAssignedOrders';

export const AssignedOrdersPage = () => {
  return (
    <AssignedOrderProvider>
      <AssignedOrder />
    </AssignedOrderProvider>
  );
};
