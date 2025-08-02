import { Request, Response } from "express";
import { Category } from "../models/category.model";
import { Product } from "../models/product.model";
import { formatResponse } from "../utilities/formatRes";
import mongoose from "mongoose";

export const deleteSubCategory = async (req: Request, res: Response) => {
  try {
    const { categoryId, subcategoryId } = req.params;

    // Validate ObjectIds
    if (!mongoose.isValidObjectId(categoryId) || !mongoose.isValidObjectId(subcategoryId)) {
      return formatResponse(res, 400, false, "Invalid category or subcategory ID");
    }

    // Find the category containing the subcategory
    const category = await Category.findById(categoryId);
    if (!category) {
      return formatResponse(res, 404, false, "Category not found");
    }

    // Find the subcategory within the category
    const subcategoryIndex = category.subCategories.findIndex(
      (sub: any) => sub._id.toString() === subcategoryId
    );

    if (subcategoryIndex === -1) {
      return formatResponse(res, 404, false, "Subcategory not found in this category");
    }

    // Get the subcategory before deletion for response
    const subcategoryToDelete = category.subCategories[subcategoryIndex];

    // Check if there are products associated with this subcategory
    const productsCount = await Product.countDocuments({
      category: categoryId,
      "subCategory._id": subcategoryId
    });

    if (productsCount > 0) {
      return formatResponse(
        res, 
        400, 
        false, 
        `Cannot delete subcategory. ${productsCount} product(s) are associated with this subcategory. Please reassign or delete the products first.`
      );
    }

    // Remove the subcategory from the array
    category.subCategories.splice(subcategoryIndex, 1);

    // Save the updated category
    await category.save();

    return formatResponse(
      res,
      200,
      true,
      "Subcategory deleted successfully",
      {
        deletedSubcategory: subcategoryToDelete,
        categoryId: categoryId,
        remainingSubcategories: category.subCategories.length
      }
    );

  } catch (error: any) {
    console.error("Error deleting subcategory:", error);
    return formatResponse(
      res,
      500,
      false,
      "Failed to delete subcategory",
      error.message
    );
  }
};

export const deleteSubCategoryForce = async (req: Request, res: Response) => {
  try {
    const { categoryId, subcategoryId } = req.params;

    // Validate ObjectIds
    if (!mongoose.isValidObjectId(categoryId) || !mongoose.isValidObjectId(subcategoryId)) {
      return formatResponse(res, 400, false, "Invalid category or subcategory ID");
    }

    // Find the category containing the subcategory
    const category = await Category.findById(categoryId);
    if (!category) {
      return formatResponse(res, 404, false, "Category not found");
    }

    // Find the subcategory within the category
    const subcategoryIndex = category.subCategories.findIndex(
      (sub: any) => sub._id.toString() === subcategoryId
    );

    if (subcategoryIndex === -1) {
      return formatResponse(res, 404, false, "Subcategory not found in this category");
    }

    // Get the subcategory before deletion for response
    const subcategoryToDelete = category.subCategories[subcategoryIndex];

    // Deactivate all products associated with this subcategory
    const updateResult = await Product.updateMany(
      {
        category: categoryId,
        "subCategory._id": subcategoryId
      },
      {
        $set: { isActive: false }
      }
    );

    // Remove the subcategory from the array
    category.subCategories.splice(subcategoryIndex, 1);

    // Save the updated category
    await category.save();

    return formatResponse(
      res,
      200,
      true,
      "Subcategory deleted successfully and associated products deactivated",
      {
        deletedSubcategory: subcategoryToDelete,
        categoryId: categoryId,
        deactivatedProducts: updateResult.modifiedCount,
        remainingSubcategories: category.subCategories.length
      }
    );

  } catch (error: any) {
    console.error("Error force deleting subcategory:", error);
    return formatResponse(
      res,
      500,
      false,
      "Failed to delete subcategory",
      error.message
    );
  }
};
