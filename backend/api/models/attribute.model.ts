// types/index.ts
import { model, Schema, Types } from 'mongoose';
import constants from '../constants';
import { Product } from './product.model';
export interface IBrand {
  name: string;
  isActive: boolean;
  category: Types.ObjectId[];
}

export interface IDiscountBrand {
  brand: Types.ObjectId;
  isActive: boolean;
  product: Types.ObjectId;
  discount: number;
  type: string;
  startDate: string;
  endDate: string;
}

export interface IDiscountCategory {
  isActive: boolean;
  category: Types.ObjectId;
  subCategory: Types.ObjectId;
  discount: number;
  type: string;
  startDate: string;
  endDate: string;
}

export interface IDiscountIndividual {
  isActive: boolean;
  product: Types.ObjectId;
  discount: number;
  type: string;
  startDate: string;
  endDate: string;
}

export interface IVoucher {
  isActive: boolean;
  code: string;
  discount: number;
  type: string;
  startDate: string;
  endDate: string;
}

export interface IDiscountPoints {
  point: number;
  amount: number;
}
export interface IBrandDocument extends IBrand, Document {}

const brandSchema = new Schema({
  name: { type: String, required: true },
  isActive: { type: Boolean, default: false },
  category: [
    { type: Types.ObjectId, ref: constants.DB.CATEGORY, required: true },
  ],
});

export const BrandModel = model<IBrandDocument>(
  `${constants.DB.ATTRIBUTE}_brand`,
  brandSchema
);
export interface IDiscountBrandDocument extends IDiscountBrand, Document {}

const discountBrandSchema = new Schema({
  brand: {
    type: Schema.ObjectId,
    ref: `${constants.DB.ATTRIBUTE}_brand`,
    required: true,
  },
  isActive: { type: Boolean, default: false },
  product: { type: Types.ObjectId, ref: constants.DB.PRODUCT, required: true },
  discount: { type: Number, required: true },
  type: { type: String, required: true },
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },
});

export const DiscountBrandModel = model<IDiscountBrandDocument>(
  `${constants.DB.ATTRIBUTE}_discount_brand`,
  discountBrandSchema
);
export interface IDiscountCategoryDocument
  extends IDiscountCategory,
    Document {}

const discountCategorySchema = new Schema({
  category: {
    type: Types.ObjectId,
    ref: constants.DB.CATEGORY,
    required: true,
  },
  isActive: { type: Boolean, default: false },
  subCategory: { 
    type: Types.ObjectId, 
    required: true,
    // Add refPath to dynamically reference the subcategory
    refPath: 'subCategoryModel'
  },
  subCategoryModel: {
    type: String,
    default: constants.DB.CATEGORY + '.subCategories'
  },
  discount: { type: Number, required: true },
  type: { type: String, required: true },
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },
});

// Add a method to manually populate the subcategory
discountCategorySchema.methods.populateSubCategory = async function() {
  if (!this.populated('category')) {
    await this.populate('category');
  }

  const category = this.category;
  if (category && category.subCategories) {
    // Find the matching subcategory in the category's subCategories array
    this.subCategory = category.subCategories.find(
      (sub: any) => sub._id.toString() === this.subCategory.toString()
    );
  }

  return this;
};

// Add pre-find middleware to automatically populate subcategory
discountCategorySchema.pre('find', function() {
  this.populate('category');
});

discountCategorySchema.post('find', async function(docs) {
  if (!Array.isArray(docs)) return;

  for (const doc of docs) {
    if (doc.category && doc.category.subCategories) {
      doc.subCategory = doc.category.subCategories.find(
        (sub: any) => sub._id.toString() === doc.subCategory.toString()
      );
    }
  }
});

export const DiscountCategoryModel = model<IDiscountCategoryDocument>(
  `${constants.DB.ATTRIBUTE}_discount_category`,
  discountCategorySchema
);
export interface IDiscountIndividualDocument
  extends IDiscountIndividual,
    Document {}

const discountIndividualSchema = new Schema({
  product: { type: Types.ObjectId, ref: constants.DB.PRODUCT, required: true },
  isActive: { type: Boolean, default: true },
  discount: { type: Number, required: true },
  type: { type: String, required: true },
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },
});

export const DiscountIndividualModel = model<IDiscountIndividualDocument>(
  `${constants.DB.ATTRIBUTE}_discount_individual`,
  discountIndividualSchema
);
export interface IVoucherDocument extends IVoucher, Document {}

const voucherSchema = new Schema({
  code: { type: String, required: true, unique: true },
  isActive: { type: Boolean, default: true },
  discount: { type: Number, required: true },
  type: { type: String, required: true },
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },
});

export const VoucherModel = model<IVoucherDocument>(
  `${constants.DB.ATTRIBUTE}_voucher`,
  voucherSchema
);
