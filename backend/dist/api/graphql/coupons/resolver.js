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
Object.defineProperty(exports, "__esModule", { value: true });
const coupons_model_1 = require("../../models/coupons.model");
const resolvers = {
    Query: {
        // Fetch a single coupon by ID
        getCoupon: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { id }) {
            try {
                const coupon = yield coupons_model_1.Coupon.findById(id);
                if (!coupon) {
                    throw new Error('Coupon not found');
                }
                return coupon;
            }
            catch (error) {
                console.error('Error fetching coupon:', error);
                throw error;
            }
        }),
        // Fetch all coupons
        getCoupons: () => __awaiter(void 0, void 0, void 0, function* () {
            try {
                return yield coupons_model_1.Coupon.find().sort('-createdAt');
                ;
            }
            catch (error) {
                console.error('Error fetching coupons:', error);
                throw error;
            }
        }),
    },
};
exports.default = resolvers;
