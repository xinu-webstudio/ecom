import { IPushNotification } from '@/(___types)';
import { NotificationLoader } from '@/components/shared/NotificationLoader';
import { timeAgo } from '@/utils/TimeAgo';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export const Notifications = ({
  notificationData,
  isLoading,
  observerRef,
}: {
  notificationData: IPushNotification[];
  isLoading: boolean;
  observerRef: React.MutableRefObject<HTMLDivElement | null>;
}) => {
  const [activeTab, setActiveTab] = useState('all');
  const navigate = useNavigate();

  const handleNotificationClick = (item: IPushNotification) => {
    if (item.type === 'register') {
      navigate('/delivery-person-request/pending');
    } else if (item.type === 'order') {
      navigate('/new-orders');
    } else if (item.type === 'order accepted') {
      navigate('/order-list');
    } else if (item.type === 'assigned order') {
      navigate('/assigned-orders');
    } else if (item.type === 'order completed') {
      navigate('/completed-orders');
    }
  };

  const renderNotifications = (items: any) => {
    return items?.map((item: any) => (
      <div
        key={item?._id}
        className="mb-4 w-full  grid grid-cols-[25px_1fr] items-start pb-4 last:mb-0 last:pb-0 border-b border-gray-100 last:border-0"
        onClick={() => handleNotificationClick(item)}
      >
        <span className="flex h-2 w-2 translate-y-1.5 rounded-full bg-blue-500" />
        <section className="grid gap-1">
          <p className="text-sm font-medium capitalize">
            {' '}
            {item.type === 'order' ? `New ` + item.type : item.type}
          </p>
          <p className="text-sm text-gray-500">{item.title}</p>
          <p className="text-xs text-gray-400">{timeAgo(item.createdAt)}</p>
        </section>
      </div>
    ));
  };

  return (
    <div className="w-full px-8 -mt-5 bg-white rounded-lg shadow-md">
      <div className="p-8 border-b border-gray-200">
        <h2 className="text-lg font-semibold">Notifications</h2>
        <p className="text-sm text-gray-500">
          You have {notificationData?.length} notifications
        </p>
      </div>

      {/* Tabs Navigation */}
      <div className="border-b border-gray-200">
        <div className="grid grid-cols-6 w-full">
          {[
            'all',
            'new Order',
            'accepted Order',
            'assigned Order',
            'completed Order',
            'registration',
          ].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-2 text-sm font-medium text-center transition-colors ${
                activeTab === tab
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>
      {isLoading ? (
        <NotificationLoader />
      ) : (
        <section className="flex flex-col gap-3" ref={observerRef}>
          <div className="p-4 overflow-y-auto">
            {activeTab === 'all' && renderNotifications(notificationData)}
            {activeTab === 'new Order' &&
              renderNotifications(
                notificationData?.filter((item) => item?.type === 'order')
              )}
            {activeTab === 'registration' &&
              renderNotifications(
                notificationData?.filter((item) => item?.type === 'register')
              )}
            {activeTab === 'completed Order' &&
              renderNotifications(
                notificationData?.filter(
                  (item) => item?.type === 'order completed'
                )
              )}
            {activeTab === 'accepted Order' &&
              renderNotifications(
                notificationData?.filter(
                  (item) => item?.type === 'order accepted'
                )
              )}
            {activeTab === 'assigned Order' &&
              renderNotifications(
                notificationData?.filter(
                  (item) => item?.type === 'assigned order'
                )
              )}

            {/* Empty state */}
            {activeTab !== 'all' &&
              ((notificationData as any)[activeTab] as any)?.length === 0 && (
                <div className="text-center py-6">
                  <p className="text-gray-500">
                    No notifications in this category
                  </p>
                </div>
              )}
          </div>
        </section>
      )}
    </div>
  );
};
