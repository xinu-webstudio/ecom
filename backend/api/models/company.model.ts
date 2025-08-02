import mongoose, { model } from "mongoose";

interface ICompany {
  name: string;
  email: string;
  phone: string;
  logo: string;
  address: string;
  bankQr: string[];
  activeDiscount: string[];
}
const companySchema = new mongoose.Schema({
  name: String,
  email: String,
  phone: String,
  logo: String,
  bankQr: [String],
  activeDiscount: String,
});
export const companyModel = model<ICompany>("Company", companySchema);