import mongoose, { Document, Model, Schema, Types } from "mongoose";
import constants from "../constants";
import { IInventory, inventorySchema } from "./inventory.model";
import { Counter } from "./counter.model";
import { Category, ICategory, ISubCategory } from "./category.model";

export interface IProductAttribute {
  name: string;
  value: any;
  totalStock: number;
  remainingStock: number;
  usedStock: number;
  reorderPoint: number;
  unit?: string;
  color?: string;
  price: number;
}
export interface IProduct extends Document {
  attributes: IProductAttribute[];
  averageRating: number;
  status: string;
  badges: string[];
  brand: mongoose.Types.ObjectId;
  category: mongoose.Types.ObjectId | ICategory;
  description: string;
  featuredImage: string;
  featuredPriority?: number;
  images: string[];
  inventoryDetails: IInventory;
  isFeatured: boolean;
  isActive: boolean;
  metaDescription?: string;
  metaTitle?: string;
  name: string;
  numberOfReviews: number;
  reviews: mongoose.Types.ObjectId[];
  searchKeywords: string[];
  sellingPrice: number;
  sku: string;
  subCategory: ISubCategory;
  tags: string[];
  attributeValue: number;
  attributeUnit: string;
  discountPrice: number;
  createdAt: Date;
  updatedAt: Date;
  notifyMe: Types.ObjectId[];
}

interface ProductModel extends Model<IProduct> {
  getProductInventoryReport(): Promise<any>;
  getCategoryInventoryReport(): Promise<any>;
}
const productAttributeSchema = new Schema<IProductAttribute>({
  name: { type: String, required: true },
  value: { type: Schema.Types.Mixed, required: true },
  unit: { type: String },
  totalStock: { type: Number, default: 0 },
  usedStock: { type: Number, default: 0 },
  reorderPoint: {
    type: Number,
    min: 0,
    default: 0,
    validate: {
      validator: Number.isInteger,
      message: "Reorder point must be a non-negative integer",
    },
  },
  remainingStock: { type: Number, default: 0 },
  color: { type: String },
  price: { type: Number },
});

const productSchema = new Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
    sellingPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    discountPrice: {
      type: Number,
      min: 0,
    },
    status: { type: String, default: "active" },
    sku: { type: String, unique: true },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: constants.DB.CATEGORY,
      required: false,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    subCategory: {
      type: mongoose.Schema.Types.Mixed,
    },
    attributeValue: { type: Number },
    attributeUnit: { type: String },
    badges: [
      {
        type: String,
      },
    ],
    isFeatured: { type: Boolean, default: false, index: true },
    featuredPriority: { type: Number },
    featuredImage: { type: String },

    averageRating: { type: Number, default: 0 },
    numberOfReviews: { type: Number, default: 0 },
    // Dynamic Attributes
    attributes: [productAttributeSchema],
    // Brand Info
    brand: {
      type: Schema.Types.ObjectId,
      ref: `${constants.DB.ATTRIBUTE}_brand`,
    },

    // Marketing and SEO
    metaTitle: { type: String },
    metaDescription: { type: String },
    images: [{ type: String }],

    // Relations
    reviews: [{ type: Schema.ObjectId, ref: constants.DB.REVIEW }],
    inventoryDetails: inventorySchema,

    // Tags
    tags: [{ type: String, index: true }],
    searchKeywords: [{ type: String, index: true }],
    notifyMe: [{ type: Schema.Types.ObjectId, ref: constants.DB.USER }],
  },
  {
    timestamps: true,
  }
);
// Category Inventory Report
productSchema.static("getCategoryInventoryReport", function () {
  return this.aggregate([
    {
      $lookup: {
        from: constants.DB.CATEGORY,
        localField: "category",
        foreignField: "_id",
        as: "categoryInfo",
      },
    },
    { $unwind: { path: "$categoryInfo", preserveNullAndEmptyArrays: true } },
    {
      $addFields: {
        isLowStock: {
          $lt: [
            "$inventoryDetails.remainingStock",
            "$inventoryDetails.reorderPoint",
          ],
        },
        isOutOfStock: {
          $lte: ["$inventoryDetails.remainingStock", 0],
        },
      },
    },
    {
      $group: {
        _id: "$categoryInfo.name",
        totalItems: { $sum: 1 },
        totalStock: { $sum: "$inventoryDetails.remainingStock" },
        lowStockItems: {
          $sum: { $cond: ["$isLowStock", 1, 0] },
        },
        outOfStockItems: {
          $sum: { $cond: ["$isOutOfStock", 1, 0] },
        },
      },
    },
    {
      $project: {
        _id: 0,
        category: "$_id",
        totalItems: 1,
        totalStock: 1,
        lowStockItems: 1,
        outOfStockItems: 1,
      },
    },
    { $sort: { category: 1 } },
  ]);
});

// Product Inventory Report
productSchema.static("getProductInventoryReport", function () {
  return this.aggregate([
    {
      $lookup: {
        from: constants.DB.CATEGORY,
        localField: "category",
        foreignField: "_id",
        as: "categoryInfo",
      },
    },
    { $unwind: { path: "$categoryInfo", preserveNullAndEmptyArrays: true } },
    {
      $addFields: {
        status: {
          $switch: {
            branches: [
              {
                case: { $lte: ["$inventoryDetails.remainingStock", 0] },
                then: "Out of Stock",
              },
              {
                case: {
                  $lt: [
                    "$inventoryDetails.remainingStock",
                    "$inventoryDetails.reorderPoint",
                  ],
                },
                then: "Low Stock",
              },
              {
                case: {
                  $gte: [
                    "$inventoryDetails.remainingStock",
                    "$inventoryDetails.reorderPoint",
                  ],
                },
                then: "In Stock",
              },
            ],
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        productName: "$name",
        category: "$categoryInfo.name",
        currentStock: "$inventoryDetails.remainingStock",
        minimumStock: "$inventoryDetails.reorderPoint",
        status: 1,
      },
    },
    { $sort: { category: 1, productName: 1 } },
  ]);
});
productSchema.pre("findOneAndUpdate", async function (next) {
  const update = this.getUpdate() as any;
  const subCategoryId = update?.$set?.subCategory;
  const categoryId = update?.$set?.category;
  if (subCategoryId && categoryId) {
    try {
      // Find the product being updated
      const product = await this.model.findOne(this.getQuery());

      if (!product) {
        throw new Error(`Product not found`);
      }

      // Find the category and its subcategories
      const category = await Category.findById(categoryId);
      if (!category) {
        throw new Error(`Category not found for product ${product._id}`);
      }

      // Find the matching subcategory
      const matchingSubCategory = category.subCategories.find(
        (sub: any) => sub._id.toString() === subCategoryId.toString()
      );
      console.log(matchingSubCategory);
      if (!matchingSubCategory) {
        console.warn(`Invalid subcategory for product ${product._id}`);
        update.subCategory = subCategoryId; // Set subCategories to null if no match is found
      } else {
        update.subCategory = matchingSubCategory; // Assign the valid subcategory ID
      }
    } catch (error) {
      console.error(`Error validating subcategory for product:`, error);
      next(error as any);
    }
  }

  next();
});
productSchema.pre("save", async function (next) {
  const product = this;

  // Only proceed if the subCategory field is being modified
  if (product.isModified("subCategory")) {
    try {
      // Find the category and its subcategories
      const category = await Category.findById(product.category);
      if (!category) {
        throw new Error(`Category not found for product ${product._id}`);
      }

      // Find the matching subcategory
      const matchingSubCategory = category.subCategories.find(
        (sub: any) => sub._id.toString() === product.subCategory.toString()
      );

      if (!matchingSubCategory) {
        console.warn(`Invalid subcategory for product ${product._id}`);
      } else {
        product.subCategory = matchingSubCategory; // Assign the valid subcategory ID
      }
    } catch (error) {
      console.error(
        `Error validating subcategory for product ${product._id}:`,
        error
      );
      next(error as any);
    }
  }

  next();
});
productSchema.pre<IProduct>("save", async function (next) {
  if (!this.isNew && !this.isModified("name")) return next();
  try {
    // Fetch category details
    const category = await Category.findById(this.category);

    if (!category) {
      throw new Error("Category not found");
    }

    // Find the matching subcategory from the embedded array
    const subCategory: any = category.subCategories.find(
      (sub: any) => sub._id.toString() === this.subCategory._id.toString()
    );

    if (!subCategory) {
      new Error("Subcategory not found in the category");
      return;
    }
    // Use the categoryCode and subCategoryCode instead of name prefixes
    const categoryPrefix = category.categoryCode.substring(0, 3);
    const subCategoryPrefix = subCategory.subCategoryCode.substring(0, 3);
    const productPrefix = this.name.substring(0, 2).toUpperCase();

    // Generate a unique counter for SKU
    const counterId = `sku_${categoryPrefix}_${subCategoryPrefix}_${productPrefix}`;
    const counter = await Counter.findByIdAndUpdate(
      counterId,
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );

    // Generate SKU using the category and subcategory codes
    // e.g., "ELE_PHO_PR001" (Electronics_Phones_Product001)
    this.sku = `${categoryPrefix}_${subCategoryPrefix}_${productPrefix}${counter.seq
      .toString()
      .padStart(3, "0")}`;

    next();
  } catch (error) {
    next(error as Error);
  }
});

// productSchema.post<IProductDocument>("save", async function (product) {
//   try {
//     const supplier = await Supplier.findById(product.supplier);
//     if (!supplier) {
//       throw new Error("Supplier not found");
//     }
//     await Supplier.findByIdAndUpdate(product.supplier, {
//       $push: { products: product._id },
//     });
//     return;
//   } catch (error) {
//     console.error(error as any);
//     return;
//   }
// });

// productSchema.virtual("discountPrice").get(async function (
//   this: IProductDocument,
// ) {
//   if (this.discountCategory === "brand") {
//     const discount = await DiscountBrandModel.findOne({ isActive: true });
//     if (!discount) {
//       return 0;
//     }
//     return discount.discount;
//   } else if (this.discountCategory === "individual") {
//     const individual = await DiscountIndividualModel.findOne({
//       isActive: true,
//     });
//     if (!individual) {
//       return 0;
//     }
//     return individual.discount;
//   } else if (this.discountCategory === "category") {
//     const category = await DiscountCategoryModel.findOne({ isActive: true });
//     if (!category) {
//       return 0;
//     }
//     return category.discount;
//   }
//   return 0;
// });
productSchema.set("toJSON", { virtuals: true });
productSchema.set("toObject", { virtuals: true });
export const Product = mongoose.model<IProduct, ProductModel>(
  constants.DB.PRODUCT,
  productSchema
);
