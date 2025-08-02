import { Document, Schema } from 'mongoose';

export interface IInventory {
  attributeDetails?: [
    {
      name: String;
      quantity: number;
    }
  ];
  unit?: string;
  reorderPoint?: number;
  totalStock: number;
  remainingStock: number;
  usedStock: number;
}

export interface IInventoryDocument extends IInventory, Document {
  createdAt: Date;
  updatedAt: Date;
}

export const inventorySchema = new Schema<IInventoryDocument>(
  {
    unit: {
      type: String,
      enum: ['ml', 'gm', 'pcs'],
      default: 'pcs',
    },
    reorderPoint: {
      type: Number,
      min: 0,
      default: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Reorder point must be a non-negative integer',
      },
    },
    remainingStock: {
      type: Number,
      min: 0,
      default: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Remaining stock must be a non-negative integer',
      },
    },
    usedStock: {
      type: Number,
      min: 0,
      default: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Used stock must be a non-negative integer',
      },
    },
    totalStock: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { id: false, timestamps: true }
);
