import { Notifications } from '@/components/ui/notification/Notification';
import { useAuth } from '@/hooks/useAuth';
import { useGetNotifications } from '@/server-action/api/push-notification';
import { useState, useEffect, useRef, useCallback } from 'react';

export const NotificationPage = () => {
  const { data } = useAuth();

  const [paginationDetails, setPaginationDetails] = useState({
    currentPage: 1,
    limit: 20,
  });

  const { data: notificationData, isLoading } = useGetNotifications(
    data?.user?._id,
    paginationDetails.limit,
    paginationDetails.currentPage
  );

  // Maintain an accumulated list of notifications
  const [accumulatedNotifications, setAccumulatedNotifications] = useState<
    any[]
  >([]);

  useEffect(() => {
    if (notificationData?.data?.notification?.length) {
      if (paginationDetails.currentPage > 1) {
        setAccumulatedNotifications((prev) => {
          const existingIds = new Set(prev.map((n) => n._id));
          const newNotifications = notificationData.data.notification.filter(
            (n: any) => !existingIds.has(n._id)
          );
          return [...prev, ...newNotifications];
        });
      } else {
        setAccumulatedNotifications(notificationData.data.notification);
      }
    }
  }, [notificationData, paginationDetails.currentPage]);

  const observerRef = useRef<HTMLDivElement | null>(null);

  const observerCallback = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const target = entries[0];

      if (
        target.isIntersecting &&
        !isLoading &&
        accumulatedNotifications.length <
          (notificationData?.data?.pagination?.total || 0)
      ) {
        setPaginationDetails((prev) => ({
          ...prev,
          currentPage: prev.currentPage + 1,
        }));
      }
    },
    [isLoading, accumulatedNotifications.length, notificationData]
  );

  useEffect(() => {
    if (!observerRef.current) return;

    const observer = new IntersectionObserver(observerCallback, {
      root: null,
      rootMargin: '200px',
      threshold: 0.1,
    });

    observer.observe(observerRef.current);

    return () => observer.disconnect();
  }, [observerCallback]);

  return (
    <Notifications
      notificationData={accumulatedNotifications}
      isLoading={isLoading}
      observerRef={observerRef}
    />
  );
};
