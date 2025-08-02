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
const user_model_1 = require("../../models/user.model");
const constants_1 = __importDefault(require("../../constants"));
const userResolvers = {
    Query: {
        getAllUsers: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { limit = 10, page = 10 }) {
            try {
                // Get total count for pagination info
                const totalCount = yield user_model_1.User.countDocuments();
                // Fetch paginated users
                const users = yield user_model_1.User.find()
                    .select("-password")
                    .populate({ path: "orders", populate: "orderedProducts.product" })
                    .populate({ path: "reviews", populate: "product user" })
                    .populate("referredBy")
                    .populate("referredUsers")
                    .populate("usedCoupons")
                    .populate("collectedCoupons")
                    .sort({ createdAt: -1 })
                    .limit(limit + 1)
                    .lean()
                    .exec();
                const totalPages = Math.ceil(totalCount / limit);
                // Check if there are more results
                const hasMore = users.length > limit;
                const paginatedUsers = users.slice(0, limit);
                return {
                    users: paginatedUsers,
                    totalCount,
                    hasMore,
                    currentPage: page,
                    totalPages,
                };
            }
            catch (error) {
                console.log(error);
                throw new Error("Failed to fetch users");
            }
        }),
        getUsersByRole: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { pagination }) {
            const { role, isActive, isVerified, limit = 10, page = 10 } = pagination;
            let query = {};
            if (!role) {
                throw new Error("Role is required");
            }
            query = { role: role };
            if (isActive != undefined) {
                query = Object.assign(Object.assign({}, query), { isActive: isActive });
            }
            if (isVerified != undefined) {
                query = Object.assign(Object.assign({}, query), { isVerified: isVerified });
            }
            console.log(query);
            const offset = (page - 1) * limit;
            if (role === constants_1.default.USERROLE.ADMIN ||
                role === constants_1.default.USERROLE.SUPERADMIN) {
                throw new Error("User is not authorized");
            }
            try {
                // Get total count for pagination info
                const totalCount = yield user_model_1.User.countDocuments(query);
                const totalPages = Math.ceil(totalCount / limit);
                // Fetch paginated users by role
                const users = yield user_model_1.User.find(query)
                    .select("-password")
                    .populate({ path: "orders", populate: "orderedProducts.product" })
                    .populate({ path: "reviews", populate: "product user" })
                    .populate("referredBy")
                    .populate("referredUsers")
                    .populate("usedCoupons")
                    .populate("collectedCoupons")
                    .skip(offset)
                    .limit(limit + 1)
                    .lean()
                    .exec();
                // Check if there are more results
                const hasMore = users.length > limit;
                const paginatedUsers = users.slice(0, limit); // Remove the extra item
                return {
                    users: paginatedUsers,
                    totalCount,
                    hasMore,
                    currentPage: page,
                    totalPages,
                };
            }
            catch (error) {
                console.error("Error fetching users by role:", error);
                throw new Error("Failed to fetch users by role");
            }
        }),
        getDriverByStatus: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { pagination }) {
            const { isVerified, limit = 10, page = 10, role } = pagination;
            let query = {};
            query = { isVerified: isVerified, role: role };
            const offset = (page - 1) * limit;
            try {
                // Get total count for pagination info
                const totalCount = yield user_model_1.User.countDocuments({ isVerified });
                const totalPages = Math.ceil(totalCount / limit);
                // Fetch paginated users by role
                const users = yield user_model_1.User.find(query)
                    .populate({ path: "orders", populate: "orderedProducts.product" })
                    .populate({ path: "reviews", populate: "product user" })
                    .populate("referredBy")
                    .populate("referredUsers")
                    .populate("usedCoupons")
                    .populate("collectedCoupons")
                    .select("-password")
                    .skip(offset)
                    .limit(limit + 1)
                    .lean()
                    .exec();
                // Check if there are more results
                const hasMore = users.length > limit;
                const paginatedUsers = users.slice(0, limit); // Remove the extra item
                return {
                    users: paginatedUsers,
                    totalCount,
                    hasMore,
                    currentPage: page,
                    totalPages,
                };
            }
            catch (error) {
                console.error("Error fetching users by role:", error);
                throw new Error("Failed to fetch users by role");
            }
        }),
        getReferredUsers: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { pagination }) {
            const { limit = 10, page = 1 } = pagination;
            const offset = (page - 1) * limit;
            try {
                // Query users who have referredUsers
                const users = yield user_model_1.User.find({ referredUsers: { $exists: true, $ne: [] } })
                    .select("-password") // Exclude password field
                    .skip(offset)
                    .limit(limit)
                    .lean()
                    .exec();
                if (!users.length) {
                    throw new Error("No referred users found");
                }
                const total = yield user_model_1.User.countDocuments({
                    referredUsers: { $exists: true, $ne: [] },
                });
                const hasMore = (users === null || users === void 0 ? void 0 : users.length) > limit;
                return {
                    users,
                    totalCount: total,
                    hasMore, // Corrected hasMore logic
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                };
            }
            catch (error) {
                throw new Error("Failed to fetch users: ");
            }
        }),
        getUser: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { id }) {
            try {
                const user = yield user_model_1.User.findById(id)
                    .select("-password")
                    .populate({ path: "orders", populate: "orderedProducts.product" })
                    .populate("referredBy")
                    .populate("referredUsers")
                    .populate({ path: "reviews", populate: "product user" })
                    .populate("usedCoupons")
                    .populate("collectedCoupons")
                    .lean()
                    .exec();
                if (!user) {
                    new Error("User not found");
                    return;
                }
                return Object.assign({}, user);
            }
            catch (error) {
                console.error("Error fetching user:", error);
                throw new Error("Failed to fetch user");
            }
        }),
    },
};
exports.default = userResolvers;
