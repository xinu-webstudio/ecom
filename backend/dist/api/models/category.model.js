"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Category = void 0;
const constants_1 = __importDefault(require("../constants"));
const mongoose_1 = __importStar(require("mongoose"));
const counter_model_1 = require("./counter.model");
const product_model_1 = require("./product.model");
const SubCategory = new mongoose_1.Schema({
    name: { type: String, required: true },
    description: { type: String },
    subCategoryCode: { type: String, unique: true, uppercase: true },
    isActive: { type: Boolean, default: true },
    images: [{ type: String }],
}, { timestamps: true });
const categorySchema = new mongoose_1.Schema({
    name: { type: String, required: true },
    description: { type: String },
    isActive: { type: Boolean, default: true },
    categoryCode: { type: String, unique: true, uppercase: true },
    subCategories: [SubCategory],
    images: [{ type: String }],
    priority: { type: Number, default: 0 },
}, { timestamps: true });
categorySchema.pre("save", function (next) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!this.isNew && !this.isModified("name"))
            return next();
        try {
            // Generate a code from the first 3 letters of the category name
            const namePrefix = this.name.substring(0, 3).toUpperCase();
            // Atomic sequence increment for category code
            const counterId = `category_${namePrefix}`;
            const counter = yield counter_model_1.Counter.findByIdAndUpdate(counterId, { $inc: { seq: 1 } }, { new: true, upsert: true });
            // Generate categoryCode (e.g., "ELE001")
            this.categoryCode = `${namePrefix}${counter.seq
                .toString()
                .padStart(3, "0")}`;
            next();
        }
        catch (error) {
            next(error);
        }
    });
});
categorySchema.pre("save", function (next) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!this.isModified("subCategories"))
            return next();
        try {
            // Loop through subcategories and generate codes for new ones
            for (const subCategory of this.subCategories) {
                if (!subCategory.subCategoryCode) {
                    // Generate a code from the first 3 letters of the subcategory name
                    const namePrefix = subCategory.name.substring(0, 3).toUpperCase();
                    // Atomic sequence increment for subcategory code
                    const counterId = `subcategory_${namePrefix}`;
                    const counter = yield counter_model_1.Counter.findByIdAndUpdate(counterId, { $inc: { seq: 1 } }, { new: true, upsert: true });
                    // Generate subCategoryCode (e.g., "PHO001")
                    subCategory.subCategoryCode = `${namePrefix}${counter.seq
                        .toString()
                        .padStart(3, "0")}`;
                }
            }
            next();
        }
        catch (error) {
            next(error);
        }
    });
});
categorySchema.pre("findOneAndUpdate", function (next) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a;
        const update = this.getUpdate(); // Get the update object
        const name = ((_a = update === null || update === void 0 ? void 0 : update.$set) === null || _a === void 0 ? void 0 : _a.name) || (update === null || update === void 0 ? void 0 : update.name); // Check for updated name
        if (name) {
            try {
                // Generate a code from the first 3 letters of the category name
                const namePrefix = name.substring(0, 3).toUpperCase();
                // Atomic sequence increment for category code
                const counterId = `category_${namePrefix}`;
                const counter = yield counter_model_1.Counter.findByIdAndUpdate(counterId, { $inc: { seq: 1 } }, { new: true, upsert: true });
                // Generate categoryCode (e.g., "ELE001")
                const categoryCode = `${namePrefix}${counter.seq
                    .toString()
                    .padStart(3, "0")}`;
                // Set the categoryCode in the update object
                this.setUpdate(Object.assign(Object.assign({}, update), { $set: Object.assign(Object.assign({}, update.$set), { categoryCode }) }));
            }
            catch (error) {
                return next(error);
            }
        }
        next();
    });
});
categorySchema.pre("findOneAndUpdate", function (next) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a;
        const update = this.getUpdate(); // Get the update object
        const subCategories = ((_a = update === null || update === void 0 ? void 0 : update.$set) === null || _a === void 0 ? void 0 : _a.subCategories) || (update === null || update === void 0 ? void 0 : update.subCategories); // Check for updated subcategories
        if (subCategories) {
            try {
                // Loop through subcategories and generate codes for new ones
                for (const subCategory of subCategories) {
                    if (!subCategory.subCategoryCode) {
                        // Generate a code from the first 3 letters of the subcategory name
                        const namePrefix = subCategory.name.substring(0, 3).toUpperCase();
                        // Atomic sequence increment for subcategory code
                        const counterId = `subcategory_${namePrefix}`;
                        const counter = yield counter_model_1.Counter.findByIdAndUpdate(counterId, { $inc: { seq: 1 } }, { new: true, upsert: true });
                        // Generate subCategoryCode (e.g., "PHO001")
                        subCategory.subCategoryCode = `${namePrefix}${counter.seq
                            .toString()
                            .padStart(3, "0")}`;
                    }
                }
                // Set the updated subCategories in the update object
                this.setUpdate(Object.assign(Object.assign({}, update), { $set: Object.assign(Object.assign({}, update.$set), { subCategories }) }));
            }
            catch (error) {
                return next(error);
            }
        }
        next();
    });
});
// Middleware to deactivate all products when the category is deactivated
categorySchema.post("findOneAndUpdate", function (doc) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a, _b;
        const update = this.getUpdate();
        // Check if the isActive field is being set to false
        if (((_a = update === null || update === void 0 ? void 0 : update.$set) === null || _a === void 0 ? void 0 : _a.isActive) === false || (update === null || update === void 0 ? void 0 : update.isActive) === false) {
            try {
                // Deactivate all products associated with this category
                yield product_model_1.Product.updateMany({ category: doc._id }, { $set: { isActive: false } });
            }
            catch (error) {
                console.error("Error deactivating products:", error);
            }
        }
        else if (((_b = update === null || update === void 0 ? void 0 : update.$set) === null || _b === void 0 ? void 0 : _b.isActive) === true || (update === null || update === void 0 ? void 0 : update.isActive) === true) {
            try {
                // activate all products associated with this category
                yield product_model_1.Product.updateMany({ category: doc._id }, { $set: { isActive: true } });
            }
            catch (error) {
                console.error("Error deactivating products:", error);
            }
        }
    });
});
exports.Category = mongoose_1.default.model(constants_1.default.DB.CATEGORY, categorySchema);
