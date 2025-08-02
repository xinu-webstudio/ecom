export interface ICompany {
  _id?: string;
  name?: string;
  email?: string;
  phone?: string;
  logo?: string;
  address?: string;
  bankQr: string[];
  activeDiscount?: string;
}
