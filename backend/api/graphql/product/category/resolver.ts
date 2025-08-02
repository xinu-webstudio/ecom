import { Category } from "../../../models/category.model";

export const categoryResolvers = {
  Query: {
    // Get a single category by ID
    getCategory: async (_: any, { id }: { id: string }) => {
      const category = await Category.findById(id);
      return category;
    },

    // Get all categories
    getAllCategories: async () => {
      const categories = await Category.find().sort('-createdAt');

      return categories;
    },
  },
};

export default categoryResolvers;
