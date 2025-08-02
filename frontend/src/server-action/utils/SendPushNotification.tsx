import { UseMutateAsyncFunction } from '@tanstack/react-query';
import { useCreateSendPushNotification } from '../api/push-notification';
import { AxiosResponse } from 'axios';
import { IPushNotification } from '@/(___types)';

interface notificationPropTypes {
  token: string;
  title: string;
  body: any;
  type: string;
  notificationStatus: string;
  isRead?: boolean;
  user: string;
  sendPushNotification?: UseMutateAsyncFunction<
    AxiosResponse<any, any>,
    any,
    IPushNotification,
    unknown
  >;
}

export const sendNotification = async ({
  body,
  notificationStatus,
  title,
  token,
  type,
  user,
  isRead,
  sendPushNotification,
}: notificationPropTypes) => {
  const toSend = {
    token: token,
    title: title,
    body: body,
    type: type,
    notificationStatus: notificationStatus,
    user: user,
    isRead: isRead ?? false,
  };
  await sendPushNotification?.(toSend);
};
