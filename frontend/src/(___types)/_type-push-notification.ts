export interface IPushNotification {
  token: string;
  title: string;
  body: any;
  type: string;
  notificationStatus: string;
  isRead?: boolean;
  user: string;
}
