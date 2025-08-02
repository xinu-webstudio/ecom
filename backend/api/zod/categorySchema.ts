import { z } from "zod";
import mongoose from "mongoose";

// Zod schema for ISubCategory
const subCategorySchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  isActive: z.boolean().default(true),
  images: z.array(z.string()),
  products: z.array(z.instanceof(mongoose.Types.ObjectId)),
});

// Zod schema for ICategory
const categorySchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  isActive: z.boolean().default(true),
  images: z.array(z.string()),
  subCategories: z.array(subCategorySchema),
  products: z.array(z.instanceof(mongoose.Types.ObjectId)),
});

// Export the schemas
export { subCategorySchema, categorySchema };
