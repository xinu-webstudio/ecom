import mongoose, { Document, Schema } from "mongoose";

export interface IWarehouse {
	name: string;
	location: string;
	isActive: boolean;
}

export interface IWarehouseDocument extends IWarehouse, Document {
	createdAt: Date;
	updatedAt: Date;
}

const warehouseSchema = new Schema<IWarehouseDocument>(
	{
		name: {
			type: String,
			required: true,
			trim: true
		},
		location: {
			type: String,
			required: true,
			trim: true
		},
		isActive: {
			type: Boolean,
			default: true
		}
	},
	{ timestamps: true }
);

// Add index for common queries
warehouseSchema.index({ name: 1 });
warehouseSchema.index({ isActive: 1 });

export const Warehouse = mongoose.model<IWarehouseDocument>('Warehouse', warehouseSchema);
