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
const reward_model_1 = require("../../models/reward.model");
const resolvers = {
    Query: {
        getPurchaseRewards: () => __awaiter(void 0, void 0, void 0, function* () {
            return reward_model_1.purchaseReward.find();
        }),
        getPointPerReferrals: () => __awaiter(void 0, void 0, void 0, function* () {
            return reward_model_1.pointPerReferral.find();
        }),
    },
};
exports.default = resolvers;
