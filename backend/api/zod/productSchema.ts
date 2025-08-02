import { z } from "zod";
const productAttributeSchema = z.object({
  name: z.string(),
  value: z.union([z.string(), z.number()]),
  unit: z.string().optional(),
  color: z.string().optional(),
  reorderPoint:z.string().optional()
});

export const productSchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  sellingPrice: z.string().transform((val) => {
    const num = Number(val);
    if (isNaN(num)) {
      throw new Error("Invalid number");
    }
    return num;
  }),
  discountCategory: z.string(),
  category: z.string().refine((val) => /^[a-f\d]{24}$/i.test(val), {
    message: "Invalid ObjectId",
  }),
  subCategory: z
    .string()
    .refine((val) => /^[a-f\d]{24}$/i.test(val))
    .optional(),
  status: z.string().optional(),
  supplier: z.string().refine((val) => /^[a-f\d]{24}$/i.test(val), {
    message: "Invalid ObjectId",
  }),
  badges: z.array(z.string()),
  isFeatured: z.string().transform((val) => {
    return val === "true";
  }),
  attributes: z.array(productAttributeSchema).optional(),
  brand: z
    .string()
    .refine((val) => /^[a-f\d]{24}$/i.test(val), {
      message: "Invalid ObjectId",
    })
    .optional(),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  images: z.array(z.string()).optional(),
  featuredImage: z.string().optional(),
  reviews: z
    .array(z.string().refine((val) => /^[a-f\d]{24}$/i.test(val)))
    .optional(),
  inventoryDetails: z.object({
    totalStock: z
      .string()
      .transform((val) => {
        const num = Number(val);
        if (isNaN(num)) {
          throw new Error("Invalid number");
        }
        return num;
      })
      .optional(),
    usedStock: z.string().optional(),
    remainingStock: z.string().optional(),
    reorderPoint: z
      .string()
      .transform((val) => {
        const num = Number(val);
        if (isNaN(num)) {
          throw new Error("Invalid number");
        }
        return num;
      })
      .optional(),
  }),
  tags: z.array(z.string()),
  searchKeywords: z.array(z.string()).optional(),
});

export type ProductSchema = z.infer<typeof productSchema>;
