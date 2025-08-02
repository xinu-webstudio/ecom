import constants from "../constants";
import mongoose, { Document, Schema } from "mongoose";
import { Counter } from "./counter.model";
import { Product } from "./product.model";

export interface ISubCategory {
  _id: string;
  name: string;
  description?: string;
  isActive: boolean;
  subCategoryCode: string;
  images: string[];
  products: mongoose.Types.ObjectId[];
}
export interface ICategory extends Document {
  name: string;
  description?: string;
  isActive: boolean;
  images: string[];
  categoryCode: string;
  subCategories: [];
  priority: number;
}
const SubCategory = new Schema<ISubCategory>(
  {
    name: { type: String, required: true },
    description: { type: String },
    subCategoryCode: { type: String, unique: true, uppercase: true },
    isActive: { type: Boolean, default: true },
    images: [{ type: String }],
  },
  { timestamps: true },
);

const categorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true },
    description: { type: String },
    isActive: { type: Boolean, default: true },
    categoryCode: { type: String, unique: true, uppercase: true },
    subCategories: [SubCategory],
    images: [{ type: String }],
    priority: { type: Number, default: 0 },
  },
  { timestamps: true },
);
categorySchema.pre<ICategory>("save", async function (next) {
  if (!this.isNew && !this.isModified("name")) return next();
  try {
    // Generate a code from the first 3 letters of the category name
    const namePrefix = this.name.substring(0, 3).toUpperCase();

    // Atomic sequence increment for category code
    const counterId = `category_${namePrefix}`;
    const counter = await Counter.findByIdAndUpdate(
      counterId,
      { $inc: { seq: 1 } },
      { new: true, upsert: true },
    );

    // Generate categoryCode (e.g., "ELE001")
    this.categoryCode = `${namePrefix}${counter.seq
      .toString()
      .padStart(3, "0")}`;
    next();
  } catch (error) {
    next(error as Error);
  }
});
categorySchema.pre("save", async function (next) {
  if (!this.isModified("subCategories")) return next();

  try {
    // Loop through subcategories and generate codes for new ones
    for (const subCategory of this.subCategories as any) {
      if (!subCategory.subCategoryCode) {
        // Generate a code from the first 3 letters of the subcategory name
        const namePrefix = subCategory.name.substring(0, 3).toUpperCase();

        // Atomic sequence increment for subcategory code
        const counterId = `subcategory_${namePrefix}`;
        const counter = await Counter.findByIdAndUpdate(
          counterId,
          { $inc: { seq: 1 } },
          { new: true, upsert: true },
        );

        // Generate subCategoryCode (e.g., "PHO001")
        subCategory.subCategoryCode = `${namePrefix}${counter.seq
          .toString()
          .padStart(3, "0")}`;
      }
    }
    next();
  } catch (error) {
    next(error as Error);
  }
});
categorySchema.pre("findOneAndUpdate", async function (next) {
  const update = this.getUpdate() as any; // Get the update object
  const name = update?.$set?.name || update?.name; // Check for updated name

  if (name) {
    try {
      // Generate a code from the first 3 letters of the category name
      const namePrefix = name.substring(0, 3).toUpperCase();

      // Atomic sequence increment for category code
      const counterId = `category_${namePrefix}`;
      const counter = await Counter.findByIdAndUpdate(
        counterId,
        { $inc: { seq: 1 } },
        { new: true, upsert: true },
      );

      // Generate categoryCode (e.g., "ELE001")
      const categoryCode = `${namePrefix}${counter.seq
        .toString()
        .padStart(3, "0")}`;

      // Set the categoryCode in the update object
      this.setUpdate({ ...update, $set: { ...update.$set, categoryCode } });
    } catch (error) {
      return next(error as Error);
    }
  }
  next();
});
categorySchema.pre("findOneAndUpdate", async function (next) {
  const update = this.getUpdate() as any; // Get the update object
  const subCategories = update?.$set?.subCategories || update?.subCategories; // Check for updated subcategories

  if (subCategories) {
    try {
      // Loop through subcategories and generate codes for new ones
      for (const subCategory of subCategories) {
        if (!subCategory.subCategoryCode) {
          // Generate a code from the first 3 letters of the subcategory name
          const namePrefix = subCategory.name.substring(0, 3).toUpperCase();

          // Atomic sequence increment for subcategory code
          const counterId = `subcategory_${namePrefix}`;
          const counter = await Counter.findByIdAndUpdate(
            counterId,
            { $inc: { seq: 1 } },
            { new: true, upsert: true },
          );

          // Generate subCategoryCode (e.g., "PHO001")
          subCategory.subCategoryCode = `${namePrefix}${counter.seq
            .toString()
            .padStart(3, "0")}`;
        }
      }

      // Set the updated subCategories in the update object
      this.setUpdate({ ...update, $set: { ...update.$set, subCategories } });
    } catch (error) {
      return next(error as Error);
    }
  }
  next();
});
// Middleware to deactivate all products when the category is deactivated
categorySchema.post("findOneAndUpdate", async function (doc) {
  const update = this.getUpdate() as any;

  // Check if the isActive field is being set to false
  if (update?.$set?.isActive === false || update?.isActive === false) {
    try {
      // Deactivate all products associated with this category
      await Product.updateMany(
        { category: doc._id },
        { $set: { isActive: false } },
      );
    } catch (error) {
      console.error("Error deactivating products:", error);
    }
  } else if (update?.$set?.isActive === true || update?.isActive === true) {
    try {
      // activate all products associated with this category
      await Product.updateMany(
        { category: doc._id },
        { $set: { isActive: true } },
      );
    } catch (error) {
      console.error("Error deactivating products:", error);
    }
  }
});
export const Category = mongoose.model<ICategory>(
  constants.DB.CATEGORY,
  categorySchema,
);
