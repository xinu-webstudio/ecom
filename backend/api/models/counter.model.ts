// counter.model.ts
import { Schema, model } from "mongoose";

interface ICounter {
  _id: string; // Unique identifier for the counter (e.g., "category_ELE", "sku_BRAND_CODE")
  seq: number; // Sequential number
}

const counterSchema = new Schema<ICounter>({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

export const Counter = model("Counter", counterSchema);
