import { model, Schema } from "mongoose";
import {
  IDistance,
  IFlat,
  IFreeDeliveryThreshold,
  IMinimumThreshold,
} from "../types/delivery.types";



const flatRateSchema = new Schema<IFlat>({
  title: {
    type: String,
  },
  description: {
    type: String,
  },
  flatRate: {
    type: Number,
  },
  isActive: {
    type: Boolean,
    default: false,
  },
  type: {
    type: String,
    default: "flat",
  },
});

const distanceRateSchema = new Schema<IDistance>({
  perKm: {
    type: Number,
  },
  fee: {
    type: Number,
  },
  type: {
    type: String,
    default: "distance",
  },
});

const minimumThresholdSchema = new Schema<IMinimumThreshold>({
  below: {
    type: Number,
  },
  charge: {
    type: Number,
  },
  isActive: {
    type: Boolean,
    default: false,
  },
});

const freeDeliveryThreshold = new Schema<IFreeDeliveryThreshold>({
  above: {
    type: Number,
  },
  charge: {
    type: Number,
  },
  isActive: {
    type: Boolean,
    default: false,
  },
});
export const flatRate = model("FlatRate", flatRateSchema);
export const distanceRate = model("Distance", distanceRateSchema);
export const minimumThreshold = model("MinimumThreshold", minimumThresholdSchema);
export const freeDelivery = model("FreeDelivery",freeDeliveryThreshold)
