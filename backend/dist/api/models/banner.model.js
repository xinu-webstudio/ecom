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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importStar(require("mongoose"));
const constants_1 = __importDefault(require("../constants"));
const bannerSchema = new mongoose_1.default.Schema({
    title: {
        type: String,
    },
    description: {
        type: String,
    },
    image: {
        type: String,
    },
    mobImage: {
        type: String,
    },
    category: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: constants_1.default.DB.CATEGORY,
    },
    subCategory: {
        type: mongoose_1.Schema.Types.ObjectId,
    },
    brand: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: `${constants_1.default.DB.ATTRIBUTE}_brand`,
    },
    product: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: constants_1.default.DB.PRODUCT,
    },
    priority: {
        type: Number,
    },
    locations: {
        type: [String],
    },
    type: {
        type: String,
        enum: ['banner', 'ads'],
        default: 'banner',
    },
    timer: {
        type: Number
    }
});
const BannerModel = (0, mongoose_1.model)(`${constants_1.default.DB.PRODUCT}_banner`, bannerSchema);
exports.default = BannerModel;
