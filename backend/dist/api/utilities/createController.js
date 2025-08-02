"use strict";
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
const mongoose_1 = __importDefault(require("mongoose"));
const formatRes_1 = require("./formatRes");
const fileHandler_1 = require("./fileHandler");
const createCRUDController = (Model, populateQuery) => ({
    //* Create new item
    create: (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const data = req.body;
            if (Array.isArray(data)) {
                const savedItems = yield Model.insertMany(data);
                return (0, formatRes_1.formatResponse)(res, 200, true, `${Model.modelName}s created successfully`, savedItems);
            }
            else {
                if (data.name) {
                    const existingItem = yield Model.findOne({ name: data.name });
                    if (existingItem) {
                        (0, formatRes_1.formatResponse)(res, 400, false, `${existingItem.name} already exist.`);
                        return;
                    }
                }
                const newItem = new Model(data);
                const savedItem = yield newItem.save();
                return (0, formatRes_1.formatResponse)(res, 200, true, `${Model.modelName} created successfully`, savedItem);
            }
        }
        catch (error) {
            // Handle duplicate key errors
            if (error.code === 11000) {
                return (0, formatRes_1.formatResponse)(res, 400, false, error);
            }
            console.log(error);
            return (0, formatRes_1.formatResponse)(res, 500, false, "Error creating item(s)", error);
        }
    }),
    update: (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        var _a;
        try {
            const data = req.body;
            if (!mongoose_1.default.Types.ObjectId.isValid(req.params.id)) {
                return (0, formatRes_1.formatResponse)(res, 400, false, "Invalid ID format.");
            }
            const id = new mongoose_1.default.Types.ObjectId(req.params.id);
            // First find the existing item without modifying it
            const existingItem = yield Model.findById(id);
            if (!existingItem) {
                return (0, formatRes_1.formatResponse)(res, 404, false, `${Model.modelName} not found`);
            }
            // Handle image if present
            if ((_a = data.transactionDetails) === null || _a === void 0 ? void 0 : _a.image) {
                data.transactionDetails.image = data.transactionDetails.image[0];
            }
            // Instead of merge, use a more controlled update approach
            const updateData = {};
            // Handle regular fields
            for (const [key, value] of Object.entries(data)) {
                if (key !== "subCategories" && key !== "timeline") {
                    updateData[key] = value;
                }
            }
            // Handle timeline separately to prevent string conversion
            if (data.timeline) {
                updateData.timeline = Object.assign(Object.assign({}, existingItem.timeline.toObject()), data.timeline);
            }
            // Handle subCategories
            if (data.subCategories && Array.isArray(data.subCategories)) {
                const subCategories = [...existingItem.subCategories];
                for (const subCategory of data.subCategories) {
                    const index = subCategories.findIndex((sc) => sc._id.toString() === subCategory._id);
                    if (index >= 0) {
                        // Update existing subcategory
                        subCategories[index] = Object.assign(Object.assign({}, subCategories[index].toObject()), subCategory);
                    }
                    else {
                        // Add new subcategory
                        subCategories.push(subCategory);
                    }
                }
                updateData.subCategories = subCategories;
            }
            // Perform the update
            const updatedItem = yield Model.findByIdAndUpdate(id, { $set: updateData }, {
                new: true,
                runValidators: true,
                context: "query",
            }).populate(populateQuery || []);
            return (0, formatRes_1.formatResponse)(res, 200, true, `${Model.modelName} updated successfully`, updatedItem);
        }
        catch (error) {
            if (error.code === 11000) {
                return (0, formatRes_1.formatResponse)(res, 400, false, `${Model.modelName} already exists.`);
            }
            console.log(error);
            return (0, formatRes_1.formatResponse)(res, 500, false, "Error updating item", error);
        }
    }),
    delete: (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const deletedItem = yield Model.findOneAndDelete({ _id: req.params.id });
            if (!deletedItem) {
                return (0, formatRes_1.formatResponse)(res, 404, false, `${Model.modelName} not found`);
            }
            // Delete associated files
            const data = deletedItem.toObject();
            for (const [, value] of Object.entries(data)) {
                if (Array.isArray(value)) {
                    const urls = value.filter((v) => typeof v === "string" && v.startsWith("/documents/"));
                    yield Promise.all(urls.map((url) => (0, fileHandler_1.deleteFile)(url)));
                }
                else if (typeof value === "string" &&
                    value.startsWith("/documents/")) {
                    yield (0, fileHandler_1.deleteFile)(value);
                }
            }
            return (0, formatRes_1.formatResponse)(res, 200, true, `${Model.modelName} deleted successfully`);
        }
        catch (error) {
            console.log(error);
            return (0, formatRes_1.formatResponse)(res, 500, false, "Error deleting item", error);
        }
    }),
    // //* Get all items
    // getAll: async (req: Request, res: Response) => {
    //   logger.info("Fetching all items");
    //   try {
    //     const items = await Model.find().populate(populateQuery || []);
    //     return formatResponse(
    //       res,
    //       200,
    //       true,
    //       `${Model.modelName} retrieved successfully`,
    //       items
    //     );
    //   } catch (error) {
    //     logger.error(error);
    //     return formatResponse(
    //       res,
    //       500,
    //       false,
    //       `Error fetching ${Model.modelName}`,
    //       error
    //     );
    //   }
    // },
    // //* Get item by ID
    // getById: async (req: Request, res: Response) => {
    //   try {
    //     // Validate if ID is a valid ObjectId
    //     if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    //       return formatResponse(
    //         res,
    //         400,
    //         false,
    //         `Invalid ${Model.modelName} ID format`
    //       );
    //     }
    //     const item = await Model.findById(req.params.id).populate(
    //       populateQuery || []
    //     );
    //     if (!item) {
    //       return formatResponse(res, 404, false, `${Model.modelName} not found`);
    //     }
    //     return formatResponse(
    //       res,
    //       200,
    //       true,
    //       `${Model.modelName} retrieved successfully`,
    //       item
    //     );
    //   } catch (error) {
    //     logger.error(error);
    //     return formatResponse(
    //       res,
    //       500,
    //       false,
    //       `Error fetching ${Model.modelName}`,
    //       error
    //     );
    //   }
    // },
});
exports.default = createCRUDController;
