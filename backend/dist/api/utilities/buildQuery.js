"use strict";
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildQuery = void 0;
const buildQuery = (query) => {
    const { page = 1, limit = 10, role, isActive, search, startDate, endDate } = query, rest = __rest(query, ["page", "limit", "role", "isActive", "search", "startDate", "endDate"]);
    const filter = {};
    // Add role filter
    if (role)
        filter.role = role;
    // Add active status filter
    if (isActive !== undefined)
        filter.isActive = isActive;
    // Add date range filter
    if (startDate && endDate) {
        filter.createdAt = {
            $gte: new Date(startDate),
            $lte: new Date(endDate),
        };
    }
    // Add search functionality
    if (search) {
        filter.$or = [
            { name: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
        ];
    }
    // Add any additional filters
    Object.keys(rest).forEach((key) => {
        filter[key] = rest[key];
    });
    return {
        filter,
        options: {
            skip: (Number(page) - 1) * Number(limit),
            limit: Number(limit),
        },
    };
};
exports.buildQuery = buildQuery;
