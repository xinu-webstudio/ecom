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
const delivery_model_1 = require("../../models/delivery.model");
const resolvers = {
    Query: {
        getFlatRates: () => __awaiter(void 0, void 0, void 0, function* () {
            return delivery_model_1.flatRate.find().sort('-createdAt');
            ;
        }),
        getDistanceRates: () => __awaiter(void 0, void 0, void 0, function* () {
            return delivery_model_1.distanceRate.find().sort('-createdAt');
            ;
        }),
        getMinimumThresholds: () => __awaiter(void 0, void 0, void 0, function* () {
            return delivery_model_1.minimumThreshold.find().sort('-createdAt');
            ;
        }),
        getFreeDeliveryThresholds: () => __awaiter(void 0, void 0, void 0, function* () {
            return delivery_model_1.freeDelivery.find().sort('-createdAt');
            ;
        }),
    },
};
exports.default = resolvers;
