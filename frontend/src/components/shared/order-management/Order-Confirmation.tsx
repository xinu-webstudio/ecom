import { Icon } from '@iconify/react/dist/iconify.js';
import { Text } from '../Text';
import { _ShippingDetailInformation } from './_Shipping-Details-Infomation';
import { useOrderConfirmation } from '../../../hooks/useOrderConfirmation';
import { AddressDetails, IOrder } from '@/(___types)/_type-order-verification';
import { _User } from '@/(___types)';
import { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { AreaField } from '../AreaField';
import { useUpdateOrder } from '@/server-action/api/order';
import { toast } from 'react-toastify';
import { Loader } from '../Loader';
import { Modal } from '@/components';
import { _AddDeliveryPerson } from '../../ui/delivery-management/(assign-delivery)/_Add-Delivery-Person';
import { useOutsideClick } from '@/hooks/UseOutsideClick';
import { sendNotification } from '@/server-action/utils/SendPushNotification';
import { useCreateSendPushNotification } from '@/server-action/api/push-notification';
import { useAuth } from '@/hooks/useAuth';
import { Maps } from './components/Map';
import { useSocket } from '@/utils/Socket';
import axios from 'axios';
import _ from 'lodash';

interface OrderConfirmationProps {
  shippingDetails: AddressDetails;
  billingDetails: AddressDetails;
  deliveryPerson?: Partial<_User>;
  orderDetails?: IOrder;
  querry?: boolean;
}

interface LocationData {
  id: string;
  name: string;
  location: [number, number];
  phone?: string;
  FCMToken?: string;
  address?: string;
}

export const OrderConfirmation = ({
  billingDetails,
  shippingDetails,
  deliveryPerson,
  querry,
  orderDetails,
}: OrderConfirmationProps) => {
  const { billingDataDetails, shippingDataValue } = useOrderConfirmation({
    shippingDetails: shippingDetails,
    billingDetails: billingDetails,
  });

  const { data: authData } = useAuth();
  const { connectedUserData } = useSocket();

  // Memoize the customer location to prevent unnecessary recalculations
  const customerLocation = useMemo(() => {
    if (!shippingDetails?.landmark) {
      console.log('No landmark data available');
      return null;
    }

    try {
      const parts = shippingDetails?.landmark?.split(',');
      if (parts.length < 2) {
        console.log('Invalid landmark format:', shippingDetails.landmark);
        return null;
      }

      const lat = Number(parts[0]?.trim());
      const lng = Number(parts[1]?.trim());

      // Validate that the numbers are valid
      if (isNaN(lat) || isNaN(lng)) {
        console.log('Invalid coordinates - NaN values:', {
          lat,
          lng,
          landmark: shippingDetails.landmark,
        });
        return null;
      }

      // Validate coordinate ranges (basic validation)
      if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        console.log('Invalid coordinate ranges:', { lat, lng });
        return null;
      }

      console.log('Valid customer location parsed:', [lat, lng]);
      return [lat, lng];
    } catch (e) {
      console.error('Error parsing customer location:', e);
      return null;
    }
  }, [shippingDetails?.landmark]);

  const [driverLocations, setDriverLocations] = useState<LocationData[]>([]);
  const [addressCache, setAddressCache] = useState<Record<string, string>>({});

  // Ref to keep track of the latest connected user data
  const latestConnectedUserData = useRef(connectedUserData);

  // Update ref when connected user data changes
  useEffect(() => {
    latestConnectedUserData.current = connectedUserData;
  }, [connectedUserData]);

  // Fetch location address with caching
  const fetchLocation = useCallback(
    async (lat: number, long: number): Promise<string> => {
      const cacheKey = `${lat},${long}`;

      // Check if we already have this location in cache
      if (addressCache[cacheKey]) {
        return addressCache[cacheKey];
      }

      try {
        const response = await axios.get(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${long}`
        );

        const address = response?.data?.display_name ?? '';

        // Update cache
        setAddressCache((prev) => ({
          ...prev,
          [cacheKey]: address,
        }));

        return address;
      } catch (error) {
        console.error('Error fetching location address:', error);
        return '';
      }
    },
    [addressCache]
  );

  // Process driver locations with throttling
  const processDriverLocations = useCallback(
    _.throttle(async () => {
      if (!latestConnectedUserData.current?.length || !authData?.user?._id)
        return;

      try {
        const drivers = await Promise.all(
          latestConnectedUserData.current
            .filter((data: any) => data?.userId !== authData.user?._id)
            .map(async (data: any) => {
              // Skip if missing critical data or invalid coordinates
              if (
                !data?.userId ||
                !data?.userName ||
                !data?.latitude ||
                !data?.longitude ||
                isNaN(Number(data.latitude)) ||
                isNaN(Number(data.longitude))
              ) {
                console.log('Skipping invalid driver data:', data);
                return null;
              }

              const address = await fetchLocation(
                data.latitude,
                data.longitude
              );

              return {
                id: data.userId,
                name: data.userName,
                location: [data.latitude, data.longitude] as [number, number],
                phone: data.phone,
                FCMToken: data.FCMToken,
                address: address,
              };
            })
        );

        // Filter out null values
        const validDrivers = drivers.filter(
          (driver) => driver !== null
        ) as LocationData[];

        setDriverLocations(validDrivers);
      } catch (error) {
        console.error('Error processing driver locations:', error);
      }
    }, 5000), // Process at most once every 5 seconds
    [authData?.user?._id, fetchLocation]
  );

  // Process connected user data into driver locations
  useEffect(() => {
    if (!connectedUserData?.length) return;

    // Trigger the throttled processing
    processDriverLocations();

    // Clean up on unmount
    return () => {
      processDriverLocations.cancel();
    };
  }, [connectedUserData, processDriverLocations]);

  const { data: userData } = useAuth();

  const [cancelReason, setCancelReason] = useState('');
  const [_assignDeliveryPerson, _setAssignDeliveryPerson] = useState(false);

  const _assignRef = useOutsideClick(() => _setAssignDeliveryPerson(false));

  const [selectedOrder, setSelectedOrder] = useState<IOrder | null>(null);

  const [showRejection, setShowRejection] = useState(false);
  const { mutateAsync: updateOrderMutation, isPending: updateOrderPending } =
    useUpdateOrder();
  const { mutateAsync: sendPushNotification } = useCreateSendPushNotification();

  const updateOrder = async () => {
    if (orderDetails) {
      console.log(orderDetails, 'order');
      const todayDate = new Date();
      const toUpdate = {
        ...orderDetails,
        orderTimeline: {
          ...orderDetails?.orderTimeline,
          orderConfirmation: todayDate,
        },
        orderStatus: 'confirmed',
      };

      await updateOrderMutation({
        id: orderDetails?._id ?? '',
        orderData: toUpdate,
      });

      await sendNotification({
        title: 'Order Confirmed',
        notificationStatus: 'Pending',
        token: orderDetails?.customer?.FCMToken ?? '',
        type: 'order',
        user: orderDetails?.customer?._id,
        body: {
          orderId: orderDetails?._id,
          date: todayDate,
        },
        isRead: false,
        sendPushNotification: sendPushNotification,
      });
    } else {
      toast.error("Order can't be confirmed");
    }
  };

  const cancelOrder = async () => {
    if (orderDetails) {
      const todayDate = new Date();
      const toUpdate = {
        ...orderDetails,
        orderStatus: 'cancelled',
        orderTimeline: {
          ...orderDetails?.orderTimeline,
          canceled: {
            reason: cancelReason,
            date: todayDate,
            by: userData?.user?._id,
          },
        },
        cancellation: {
          reason: cancelReason,
          date: todayDate,
        },
      };
      await updateOrderMutation({
        id: orderDetails?._id ?? '',
        orderData: toUpdate,
      });
    } else {
      toast.error("Order can't be cancelled");
    }
  };

  if (updateOrderPending) {
    return <Loader titleName="Updating Order" />;
  }

  return (
    <div>
      <div className="flex flex-col shadow-sm rounded-lg bg-white">
        <section className="flex place-items-center gap-2 border-b border-grey-100 py-5 px-6">
          <div className="w-3 h-3 rounded-full bg-primary-blue" />
          <Text variant="grey-500" size="body-base-lg">
            With Delivery Person- {deliveryPerson?.name ?? 'Not Assigned'}
          </Text>
        </section>
        <section className="flex justify-between pt-4 pb-6 px-6">
          <div className="flex justify-between gap-36 ">
            <section className="flex flex-col gap-4">
              <div className="flex place-items-center gap-3">
                <img src="/location.png" alt="" className="h-7 w-7" />
                <Text size="body-base-rare">Shipping Address</Text>
              </div>

              <div className="flex flex-col gap-[10px]">
                {shippingDataValue.map(
                  ({ label, value, isLandmark }, index) => (
                    <_ShippingDetailInformation
                      key={index}
                      label={label}
                      value={value}
                      isLandmark={isLandmark}
                    />
                  )
                )}
              </div>
            </section>
            <section>
              <Icon icon="iconamoon:edit" />
            </section>
          </div>

          <div className="flex justify-between gap-36">
            <section className="flex flex-col gap-4">
              <div className="flex place-items-center gap-3">
                <img src="/billing.png" alt="" className="h-7 w-7" />
                <Text size="body-base-rare">Billing Address</Text>
              </div>

              <div className="flex flex-col gap-[10px]">
                {billingDataDetails?.map(
                  ({ label, value, isLandmark }, index) => (
                    <_ShippingDetailInformation
                      key={index}
                      label={label}
                      value={value}
                      isLandmark={isLandmark}
                    />
                  )
                )}
              </div>
            </section>
            <section>
              <Icon icon="iconamoon:edit" />
            </section>
          </div>
        </section>
      </div>

      {orderDetails && !orderDetails?.orderTimeline?.orderConfirmation && (
        <section id="order-action">
          <div className="flex mt-6 items-center justify-start gap-4">
            {!showRejection && (
              <>
                <button
                  className="bg-green-400 text-white py-2 px-4 rounded text-center flex items-center gap-2 justify-center"
                  onClick={updateOrder}
                >
                  <Icon icon="iconamoon:check" fontSize={20} />
                  Accept Order
                </button>
                <button
                  className="bg-red text-white py-2 px-4 rounded text-center flex items-center gap-2 justify-center"
                  onClick={() => setShowRejection(true)}
                >
                  <Icon icon="iconamoon:close" width={24} height={24} />
                  Reject Order
                </button>
              </>
            )}
          </div>

          {/* Delete reason */}
          {showRejection && (
            <div className="w-full h-full mt-4 flex flex-col gap-4">
              <AreaField
                label="Reason for Rejection"
                name="reason"
                placeholder="Reason for Rejection"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
              />
              <div className="flex items-center justify-start gap-4">
                <button
                  className="bg-green-400 text-white py-2 px-4 rounded text-center flex items-center gap-2 justify-center"
                  onClick={cancelOrder}
                >
                  <Icon icon="iconamoon:check" fontSize={20} />
                  Proceed
                </button>
                <button
                  className="bg-red text-white py-2 px-4 rounded text-center flex items-center gap-2 justify-center"
                  onClick={() => setShowRejection(false)}
                >
                  <Icon icon="iconamoon:close" width={24} height={24} />
                  Cancel
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {orderDetails &&
        !querry &&
        orderDetails?.orderStatus === 'confirmed' &&
        (orderDetails?.deliveryStatus === 'unassigned' ||
          !orderDetails?.deliveryPerson) && (
          <button
            className="mt-6 bg-primary-blue text-white py-2 px-4 rounded"
            id="order-action"
            onClick={() => {
              _setAssignDeliveryPerson(true);
              setSelectedOrder(orderDetails);
            }}
          >
            Assign Delivery
          </button>
        )}

      {_assignDeliveryPerson && (
        <Modal ref={_assignRef} classname="w-[80%] h-%[450px] overflow-scroll ">
          <div className="flex flex-1">
            <_AddDeliveryPerson
              buttonTitle="Submit"
              onCancel={() => _setAssignDeliveryPerson(false)}
              title="Assign Delivery Person"
              orderDetails={selectedOrder}
            />
            <Maps
              key={`map-${orderDetails?._id || 'default'}`}
              customerLocation={customerLocation ?? undefined}
              customerAddress={shippingDetails?.address}
              drivers={driverLocations}
              onAssignDriver={async (driver: any) => {
                const toSend = {
                  token: driver?.FCMToken,
                  title: 'Delivery Assignment Request',
                  body: {
                    orderId: orderDetails?._id ?? '',
                    location: `${orderDetails?.shippingAddress?.address ?? ''} ,${orderDetails?.shippingAddress?.landmark ?? ''}`,
                  },
                  type: 'Delivery Assignment Request',
                  notificationStatus: 'Pending',
                  user: driver.id,
                };
                await sendPushNotification(toSend);
                _setAssignDeliveryPerson(false);
              }}
            />
          </div>
        </Modal>
      )}
    </div>
  );
};
