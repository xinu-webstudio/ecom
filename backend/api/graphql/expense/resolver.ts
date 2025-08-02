import {Expense, ExpenseCategory} from "../../models/expense.model";

// Pagination input type
interface PaginationInput {
  page?: number;
  limit?: number;
}

// Paginated response type
interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
    limit: number;
  };
}

const resolvers = {
  Query: {
    getExpense: async (_: any, { id }: { id: string }) => {
      try {
        const expense = await Expense.findById(id).exec();
        if (!expense) {
          throw new Error("Expense not found");
        }
        return expense;
      } catch (error: any) {
        throw new Error(`Error fetching expense: ${error.message}`);
      }
    },

    getAllExpenses: async (_: any, { page = 1, limit = 10 }: PaginationInput) => {
      try {
        const skip = (page - 1) * limit;
        
        // Get total count for pagination info
        const totalItems = await Expense.countDocuments().exec();
        
        // Get paginated data
        const data = await Expense.find()
          .sort('-createdAt')
          .skip(skip)
          .limit(limit)
          .exec();

        const totalPages = Math.ceil(totalItems / limit);
        
        const paginatedResponse: PaginatedResponse<typeof data[0]> = {
          data,
          pagination: {
            currentPage: page,
            totalPages,
            totalItems,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1,
            limit
          }
        };

        return paginatedResponse;
      } catch (error: any) {
        throw new Error(`Error fetching expenses: ${error.message}`);
      }
    },

    getAllExpensesCategory: async (_: any, { page = 1, limit = 10 }: PaginationInput) => {
      try {
        const skip = (page - 1) * limit;
        
        // Get total count for pagination info
        const totalItems = await ExpenseCategory.countDocuments().exec();
        
        // Get paginated data
        const data = await ExpenseCategory.find()
          .sort('-createdAt')
          .skip(skip)
          .limit(limit)
          .exec();

        const totalPages = Math.ceil(totalItems / limit);
        
        const paginatedResponse: PaginatedResponse<typeof data[0]> = {
          data,
          pagination: {
            currentPage: page,
            totalPages,
            totalItems,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1,
            limit
          }
        };

        return paginatedResponse;
      } catch (error: any) {
        throw new Error(`Error fetching expense categories: ${error.message}`);
      }
    },

    getExpenseCategory: async (_: any, { id }: { id: string }) => {
      try {
        const category = await ExpenseCategory.findById(id).exec();
        if (!category) {
          throw new Error("Expense category not found");
        }
        return category;
      } catch (error: any) {
        throw new Error(`Error fetching expense category: ${error.message}`);
      }
    }
  },
};

export default resolvers;