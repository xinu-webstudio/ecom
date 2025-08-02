import { Router } from "express";
import { isAdmin, isAuthenticated } from "../middlewares/auth.middleware";
import { deleteSubCategory, deleteSubCategoryForce } from "../controllers/subcategory.controller";

const router = Router();

// DELETE /api/subcategory/:categoryId/:subcategoryId
// Deletes a subcategory if no products are associated with it
router.delete(
  "/subcategory/:categoryId/:subcategoryId",
  isAuthenticated,
  isAdmin,
  deleteSubCategory
);

// DELETE /api/subcategory/:categoryId/:subcategoryId/force
// Force deletes a subcategory and deactivates associated products
router.delete(
  "/subcategory/:categoryId/:subcategoryId/force",
  isAuthenticated,
  isAdmin,
  deleteSubCategoryForce
);

export default router;
