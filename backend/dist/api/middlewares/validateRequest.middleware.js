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
exports.validateRequest = void 0;
const formatRes_1 = require("../utilities/formatRes");
const validateRequest = (schema) => {
    return (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            if (schema.params) {
                req.params = yield schema.params.parseAsync(req.params);
            }
            if (schema.body) {
                req.body = yield schema.body.parseAsync(req.body);
            }
            if (schema.query) {
                req.query = yield schema.query.parseAsync(req.query);
            }
            next();
        }
        catch (error) {
            (0, formatRes_1.formatResponse)(res, 500, false, "Internal server error", error);
            return;
        }
    });
};
exports.validateRequest = validateRequest;
