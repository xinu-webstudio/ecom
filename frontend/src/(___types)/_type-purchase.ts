import { IProduct } from './_type-product-details';
import { ISupplier } from './_type-supplier';

export interface IPurchase {
  _id: string;
  products: {
    _id?: string;
    quantity: number;
    expiryDate: string | Date;
    price: number | string;
    paidAmount: number;
    attributes: {
      name: string;
      price: number | string;
      quantity: number | string;
      expiryDate: string | Date;
      paidAmount: string | number;
    }[];
    product: IProduct | string;
    productId?: string;
  }[];
  supplier: ISupplier;
  createdAt: Date | string;
  billNo: string;
  discount: number;
  discountType: string;
  totalAmount: number;
  paid: number;
}

export interface InputIPurchase {
  products: {
    quantity: number;
    expiryDate: string | Date;
    price: number | string;
    paidAmount: number;
    attributes: {
      name: string;
      price: number | string;
      quantity: number | string;
      expiryDate: string | Date;
      paidAmount: string | number;
    }[];
    product: string;
  }[];
  supplier: string;
  billNo: string;
  discount: number;
  discountType: string;
  totalAmount: number;
  paid: number;
}
