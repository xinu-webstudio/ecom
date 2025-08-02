import { DateFormatter } from '@/utils/DateFormatter';
import { IOrder } from '../../../../(___types)';
import { OrderManagementBasicSetup } from '../../../../constants';
import {
  Breadcrumb,
  Text,
  OrderConfirmation,
  TotalBill,
  ConfirmedOrderItemList,
  OrderTimeLine,
  OrderDetailsLoader,
} from '../../../shared';
import { _OrderVerifyHeader } from '../_Order-Verify-Header';

interface orderTrackingPropTypes {
  orderDetails: IOrder;
  isPending: boolean;
  isFetching: boolean;
  query?: boolean;
}

export const OrderTracking = ({
  orderDetails,
  isFetching,
  isPending,
  query,
}: orderTrackingPropTypes) => {
  const completedDate = DateFormatter(
    orderDetails?.orderTimeline?.deliveryCompletion
  );

  const orderID = orderDetails?._id?.slice(
    orderDetails?._id?.length - 5,
    orderDetails?._id?.length
  );

  const startedDate = DateFormatter(orderDetails?.orderTimeline?.orderCreated);
  return (
    <div className="flex flex-col pl-7 pr-8 gap-6" id="parent">
      <section
        className="flex place-items-center justify-between pt-6 "
        id="header-title-breadcrumb"
      >
        <Text size="heading-lg-rare" variant="fade-black">
          Order Tracking
        </Text>
        <Breadcrumb
          items={OrderManagementBasicSetup().orderTrackingBreadcrumbData}
        />
      </section>

      {isFetching || isPending ? (
        <OrderDetailsLoader />
      ) : (
        <section className="flex flex-col gap-4">
          <_OrderVerifyHeader
            orderId={`OR-${orderID}`}
            completedDate={completedDate?.toDateString() ?? ''}
            startedDate={startedDate?.toDateString() ?? ''}
            orderDetails={orderDetails} // ✅ Add this line
          />

          <div className="flex justify-between gap-3 w-full ">
            <section className="flex flex-col  gap-2  w-[75%]">
              <ConfirmedOrderItemList items={orderDetails.orderedProducts} />

              <TotalBill billDetails={orderDetails.billDetails} />

              <OrderConfirmation
                billingDetails={orderDetails?.billingAddress}
                shippingDetails={orderDetails?.shippingAddress}
                deliveryPerson={orderDetails?.deliveryPerson}
                orderDetails={orderDetails}
                querry={query}
              />
            </section>
            <section className="w-[25%]">
              <OrderTimeLine timeline={orderDetails?.orderTimeline} />
            </section>
          </div>
        </section>
      )}
    </div>
  );
};
