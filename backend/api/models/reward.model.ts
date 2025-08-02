import mongoose, {model, Schema} from "mongoose";
import constants from "../constants";

// PurchaseReward schema
interface IPurchaseReward {
  isActive: boolean;
  earned: {
    point: number;
    cash: number;
  };
  equivalence: {
    point: number;
    cash: number;
  };
}

const purchaseRewardSchema = new Schema<IPurchaseReward>({
  isActive: { type: Boolean, default: false },
  earned: {
    point: { type: Number, required: true },
    cash: { type: Number, required: true },
  },
  equivalence: {
    point: { type: Number, required: true },
    cash: { type: Number, required: true },
  },
});

// PointPerReferral schema
interface IPointPerReferral {
  isActive: boolean;
  point: number;
  cash: number;
}

const pointPerReferralSchema = new Schema<IPointPerReferral>({
  isActive: { type: Boolean, default: false },
  point: { type: Number, required: true },
  cash: { type: Number, required: true },
});

export const pointPerReferral = model<IPointPerReferral>(`${constants.DB.REWARD}_pointPerReferral`, pointPerReferralSchema);
export const purchaseReward = model<IPurchaseReward>(`${constants.DB.REWARD}_purchaseReward`, purchaseRewardSchema);