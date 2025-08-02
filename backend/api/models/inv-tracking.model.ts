import { model, Schema, Types } from "mongoose";
import constants from "../constants";

export enum InventoryActionType {
  PURCHASE = "PURCHASE",
  PURCHASE_UPDATE = "PURCHASE_UPDATE",
  PURCHASE_DELETE = "PURCHASE_DELETE",
  PURCHASE_RETURNED = "PURCHASE_RETURNED",
  ADJUSTMENT = "ADJUSTMENT",
  RETURN = "RETURN",
  SALE = "SALE",
  DAMAGE = "DAMAGE",
  OTHER = "OTHER",
}

export interface IInventoryTracking {
  product: Types.ObjectId;
  variant?: Types.ObjectId; // Optional, for tracking specific variants
  actionType: InventoryActionType;
  quantityChange: number;
  source: {
    type: string; // e.g., "Purchase", "User", "System"
    id: Types.ObjectId; // e.g., Purchase ID, User ID, etc.
  };
  metadata?: Record<string, any>; // Additional metadata (e.g., reason for adjustment)
  createdAt: Date;
  updatedAt: Date;
}

const InventoryTrackingSchema = new Schema<IInventoryTracking>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: constants.DB.PRODUCT,
      required: true,
    },
    variant: {
      type: Schema.Types.ObjectId,
    },
    actionType: {
      type: String,
      enum: Object.values(InventoryActionType),
      required: true,
    },
    quantityChange: {
      type: Number,
      required: true,
    },
    source: {
      type: {
        type: String,
        required: true,
      },
      id: {
        type: Schema.Types.ObjectId,
        required: true,
      },
    },
    metadata: {
      type: Schema.Types.Mixed, // Flexible field for additional data
    },
  },
  { timestamps: true }
);

export const InventoryTracking = model<IInventoryTracking>(
  "InventoryTracking",
  InventoryTrackingSchema
);
