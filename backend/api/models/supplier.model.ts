import mongoose, { Document, Schema, Types } from "mongoose";
import constants from "../constants";

export interface IBankDetails {
  accountHolderName: string;
  accountNumber: string;
  bankName: string;
  branch: string;
  paymentTerms: string;
}

export interface ISupplier {
  name: string;
  description?: string;
  // Contact
  email: string;
  phone: string;
  businessType: string;
  contactPerson: {
    name: string;
    phone: string;
    email: string;
  };
  address:string
  // Address
  addresses: {
    district: string;
    address: string;
    province: string;
  };
  businessInfo: {
    company: string;
    PAN: string;
  };
  bankDetails: IBankDetails;
  products: Types.ObjectId[];
  logo?: string;
}

export interface ISupplierDocument extends ISupplier, Document {
  createdAt: Date;
  updatedAt: Date;
  _id: string;
}

const bankDetailsSchema = new Schema(
  {
    accountHolderName: { type: String },
    accountNumber: { type: String },
    bankName: { type: String },
      paymentTerms: { type: String },
      branch: { type: String },
  },
  { _id: false }
);

const SupplierSchema = new Schema<ISupplierDocument>(
  {
    name: { type: String },
    businessType: {
      type: String,

      index: true,
    },
    description: { type: String },

    // Contact Information
    email: { type: String, unique: true },
    phone: { type: String },
    contactPerson: {
      name: { type: String },
      phone: { type: String },
      email: { type: String },
    },

    // Address
    addresses: {
      district: { type: String },
      address: { type: String },
      province: { type: String },
    },
    address: {
      type:String
    },

    // Financial Information
    bankDetails: { type: bankDetailsSchema },
      businessInfo:{
        company: { type: String },
          PAN: { type: String },
      },
    // Product Related
    products: [{ type: mongoose.Schema.Types.ObjectId, ref: constants.DB.PRODUCT }],

    // Branding
    logo: { type: String },
  },
  {
    timestamps: true,
  }
);
export const Supplier = mongoose.model<ISupplierDocument>(
  constants.DB.SUPPLIER,
  SupplierSchema
);
