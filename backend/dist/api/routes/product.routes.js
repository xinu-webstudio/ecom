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
const auth_middleware_1 = require("./../middlewares/auth.middleware");
const createModelRoute_1 = __importDefault(require("../utilities/createModelRoute"));
const product_model_1 = require("../models/product.model");
const multer_1 = require("../utilities/multer");
const fileHandler_1 = require("../utilities/fileHandler");
const router = (0, createModelRoute_1.default)('/product', product_model_1.Product, {
    delete: [auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin],
    getAll: [],
    create: [
        auth_middleware_1.isAuthenticated,
        // isAdmin,
        multer_1.upload.any(),
        fileHandler_1.processFilesMiddleware,
    ],
    update: [
        auth_middleware_1.isAuthenticated,
        // isAdmin,
        multer_1.upload.any(),
        fileHandler_1.processFilesMiddleware,
    ],
});
router.get('/soft-reset', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    let totalCount = 0;
    const minute = new Date().getMinutes();
    const hours = new Date().getHours();
    const seconds = new Date().getSeconds();
    const time = hours + ':' + minute + ':' + seconds;
    console.log(time, 'Starting time');
    const products = yield product_model_1.Product.find({});
    // console.log(products);
    for (const product of products) {
        const productInventoryDetails = product === null || product === void 0 ? void 0 : product.inventoryDetails;
        if (((_a = product === null || product === void 0 ? void 0 : product.attributes) === null || _a === void 0 ? void 0 : _a.length) === 1 && productInventoryDetails) {
            if ((productInventoryDetails.remainingStock !== 0 &&
                product.attributes[0].remainingStock === 0) ||
                (productInventoryDetails.remainingStock !== 0 &&
                    product.attributes[0].remainingStock === 0) ||
                (productInventoryDetails.usedStock !== 0 &&
                    product.attributes[0].usedStock === 0)) {
                product.attributes[0].remainingStock =
                    productInventoryDetails.remainingStock;
                product.attributes[0].totalStock = productInventoryDetails.totalStock;
                product.attributes[0].usedStock = productInventoryDetails.usedStock;
                yield product.save();
                totalCount++;
            }
        }
    }
    const min = new Date().getMinutes();
    const hrs = new Date().getHours();
    const secs = new Date().getSeconds();
    const finished = hrs + ':' + min + ':' + secs;
    console.log(finished, 'ending time');
    res.json({
        message: 'Soft reset completed',
        products: products,
        totalProudctsUpdated: totalCount,
        totalProducts: products.length,
    });
}));
exports.default = router;
