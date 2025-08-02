"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const subcategory_controller_1 = require("../controllers/subcategory.controller");
const router = (0, express_1.Router)();
// DELETE /api/subcategory/:categoryId/:subcategoryId
// Deletes a subcategory if no products are associated with it
router.delete("/subcategory/:categoryId/:subcategoryId", auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin, subcategory_controller_1.deleteSubCategory);
// DELETE /api/subcategory/:categoryId/:subcategoryId/force
// Force deletes a subcategory and deactivates associated products
router.delete("/subcategory/:categoryId/:subcategoryId/force", auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin, subcategory_controller_1.deleteSubCategoryForce);
exports.default = router;
