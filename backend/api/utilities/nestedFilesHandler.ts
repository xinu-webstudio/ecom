import { Request, Response, NextFunction } from "express";
import multer from "multer";

const upload = multer({ dest: "uploads/" });

export const flattenNestedFields = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (req.body.subCategories && Array.isArray(req.body.subCategories)) {
    req.body.subCategories.forEach((subCategory: any, index: number) => {
      if (subCategory.images) {
        // Flatten nested field names dynamically
        req.body[`subCategories[${index}].images`] = subCategory.images;
        delete subCategory.images; // Remove the nested images field
      }
    });
  }
  next();
};

export const reconstructNestedFields = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (req.files) {
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };

    // Handle subCategory images
    if (req.body.subCategories && Array.isArray(req.body.subCategories)) {
      req.body.subCategories.forEach((subCategory: any, index: number) => {
        const fieldName = `subCategories[${index}].images`;
        if (files[fieldName]) {
          subCategory.images = files[fieldName].map((file) => file.path);
        }
      });
    }

    // Handle top-level category images
    if (files["images"]) {
      req.body.images = files["images"].map((file) => file.path);
    }
  }
  next();
};
