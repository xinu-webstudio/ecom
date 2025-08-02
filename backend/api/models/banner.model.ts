import mongoose, { model, Schema, Types } from "mongoose";
import { ICategory, ISubCategory } from "./category.model";
import { IBrand } from "./attribute.model";
import { IProduct } from "./product.model";
import constants from "../constants";

export interface IBanner {
  _id: string;
  title: string;
  description: string;
  image: string;
  mobImage: string;
  category: Types.ObjectId | ICategory;
  subCategory: Types.ObjectId | ISubCategory;
  brand: Types.ObjectId | IBrand;
  product: Types.ObjectId | IProduct;
  priority: number;
  locations: string[];
  type: string;
  timer:number
}
const bannerSchema = new mongoose.Schema<IBanner>({
  title: {
    type: String,
  },
  description: {
    type: String,
  },
  image: {
    type: String,
  },
  mobImage: {
    type: String,
  },
  category: {
    type: Schema.Types.ObjectId,
    ref: constants.DB.CATEGORY,
  },
  subCategory: {
    type: Schema.Types.ObjectId,
  },
  brand: {
    type: Schema.Types.ObjectId,
    ref: `${constants.DB.ATTRIBUTE}_brand`,
  },
  product: {
    type: Schema.Types.ObjectId,
    ref: constants.DB.PRODUCT,
  },
  priority: {
    type: Number,
  },
  locations: {
    type: [String],
  },
  type:{
    type: String,
    enum:['banner','ads'],
    default: 'banner',
  },
  timer:{
    type:Number
  }
});
const BannerModel = model<IBanner>(
  `${constants.DB.PRODUCT}_banner`,
  bannerSchema,
);
export default BannerModel;
