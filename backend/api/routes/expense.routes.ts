import { isAuthenticated } from '../middlewares/auth.middleware';
import { Expense, ExpenseCategory } from '../models/expense.model';
import createModelRoutes from '../utilities/createModelRoute';
import { Router } from 'express';
const router = Router();
const expenseRouter = createModelRoutes('/expense', Expense, {
  create: [isAuthenticated],
  getById: [isAuthenticated],
  getAll: [isAuthenticated],
  delete: [isAuthenticated],
});
const expenseCategoryRouter = createModelRoutes(
  '/expense/category',
  ExpenseCategory,
  {
    create: [isAuthenticated],
    getById: [isAuthenticated],
    getAll: [isAuthenticated],
  }
);
router.use(expenseCategoryRouter);
router.use(expenseRouter);

export default router;
