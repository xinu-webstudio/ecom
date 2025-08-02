import { Types, Document } from "mongoose";

export interface INotification extends Document {
  token: string;
  title: string;
  body: any;
  type: string;
  notificationStatus: string;
  user: Types.ObjectId;
  isRead?:boolean
  createdAt: Date;
  createdBy: Types.ObjectId;
  updatedBy: Types.ObjectId;
}
