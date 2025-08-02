import { SettleDelivery } from '@/components/ui/delivery-management/(settle-delievery)/SettleDelivery';
import { DeliverySettlementContextProvider } from '@/contexts/useDeliverySettlement';

export const SettleDeliveryPage = () => {
  return (
    <DeliverySettlementContextProvider>
      <SettleDelivery />
    </DeliverySettlementContextProvider>
  );
};
