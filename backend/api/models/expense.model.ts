import { model, Schema } from "mongoose";
import constants from "../constants";

export interface IExpenseCategory {
  name: string;
}
export interface IExpense {
  expenseCategory: string;
  date: Date;
  description: string;
  amount: number;
  purchaseId: Schema.Types.ObjectId;
}

const ExpenseCategorySchema = new Schema({
  name: {
    type: String,
    required: true,
  },
});
const ExpenseSchema = new Schema({
  expenseCategory: {
    type: String,
  },
  date: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    trim: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  purchaseId: {
    type: Schema.Types.ObjectId,
    ref: constants.DB.PURCHASE,
  },
},{timestamps:true});
export const ExpenseCategory = model<IExpenseCategory>(
  "ExpenseCategory",
  ExpenseCategorySchema,
);
export const Expense = model<IExpense>(constants.DB.EXPENSE, ExpenseSchema);
