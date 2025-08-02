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
exports.User = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const constants_1 = __importDefault(require("../constants"));
const vehicleSchema = new mongoose_1.Schema({
    type: {
        type: String,
        required: true,
    },
    model: {
        type: String,
    },
    number: {
        type: String,
        required: true,
    },
    images: {
        type: [String],
    },
});
const userSchema = new mongoose_1.Schema({
    name: { type: String, required: true },
    email: { type: String, unique: true, required: true },
    dob: { type: String },
    gender: {
        type: String,
        enum: Object.values(constants_1.default.GENDER),
        required: true,
    },
    password: { type: String, select: false },
    status: {
        type: String,
        enum: [constants_1.default.USERSTATUS.ACTIVE, constants_1.default.USERSTATUS.INACTIVE],
        default: constants_1.default.USERSTATUS.ACTIVE,
    },
    driverRejectedMessage: {
        type: String,
    },
    phone: { type: String },
    license: { type: String },
    licenseNumber: { type: String },
    billBook: [{ type: String }],
    citizenship: [{ type: String }],
    vehicle: vehicleSchema,
    joinDate: { type: String, default: Date.now },
    image: { type: String },
    isActive: { type: Boolean, default: true },
    referralCode: { type: String, unique: true },
    role: {
        type: String,
        enum: Object.values(constants_1.default.USERROLE),
        default: constants_1.default.USERROLE.CUSTOMER,
    },
    lastLogin: {
        type: Date,
        default: Date.now,
    },
    isVerified: {
        type: Boolean,
        default: true,
    },
    FCMToken: { type: String },
    deleteAt: { type: Date },
    resetPasswordToken: { type: String },
    resetPasswordTokenExpiresAt: { type: String },
    isResetEmailVerified: { type: Boolean, default: false },
    verificationToken: { type: String },
    verificationTokenExpiresAt: { type: String },
    address: {
        type: String,
    },
    lastSeen: { type: Date },
    addresses: [
        {
            streetAddress: { type: String },
            city: { type: String },
            state: { type: String },
            postalCode: { type: String },
            isDefault: { type: Boolean, default: false },
            addressType: {
                type: String,
                enum: Object.values(constants_1.default.ADDRESSTYPE),
            },
        },
    ],
    orders: [{ type: mongoose_1.default.Schema.Types.ObjectId, ref: constants_1.default.DB.ORDER }],
    cashCollected: {
        type: Number,
        default: 0,
        set: function (value) {
            return Math.round(value);
        },
        get: function (value) {
            return Math.round(value);
        },
    },
    cashHandover: {
        type: Number,
        default: 0,
        set: function (value) {
            return Math.round(value);
        },
        validate: {
            validator: function (value) {
                return Number.isInteger(value);
            },
            message: 'Cash handover must be an integer',
        },
    },
    usedCoupons: [
        { type: mongoose_1.default.Schema.Types.ObjectId, ref: constants_1.default.DB.COUPON },
    ],
    collectedCoupons: [
        { type: mongoose_1.default.Schema.Types.ObjectId, ref: constants_1.default.DB.COUPON },
    ],
    loyaltyPoints: { type: Number, default: 0 },
    reviews: [
        { type: mongoose_1.default.Schema.Types.ObjectId, ref: constants_1.default.DB.REVIEW },
    ],
    referredBy: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: constants_1.default.DB.USER,
    },
    referredUsers: [
        { type: mongoose_1.default.Schema.Types.ObjectId, ref: constants_1.default.DB.USER },
    ],
    // Facial Recognition Data
    facialRecognition: {
        isEnrolled: {
            type: Boolean,
            default: false,
            index: true, // For quick enrolled user queries
        },
        faceDescriptors: [
            {
                type: [Number], // Store as array of numbers for MongoDB compatibility
                required: false,
            },
        ],
        enrollmentDate: Date,
        lastAuthenticationDate: Date,
        authenticationCount: {
            type: Number,
            default: 0,
        },
        securitySettings: {
            requireLiveness: {
                type: Boolean,
                default: true,
            },
            confidenceThreshold: {
                type: Number,
                default: 0.6,
                min: 0.1,
                max: 1.0,
            },
            maxAttempts: {
                type: Number,
                default: 3,
                min: 1,
                max: 10,
            },
        },
    },
    // Device Management
    devices: [
        {
            type: mongoose_1.default.Schema.Types.ObjectId,
            ref: 'DeviceInfo',
        },
    ],
    trustedDevices: [
        {
            type: mongoose_1.default.Schema.Types.ObjectId,
            ref: 'DeviceInfo',
        },
    ],
    primaryDevice: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: 'DeviceInfo',
    },
    // Security Settings
    securityProfile: {
        twoFactorEnabled: {
            type: Boolean,
            default: false,
        },
        deviceTrustRequired: {
            type: Boolean,
            default: false,
        },
        allowNewDevices: {
            type: Boolean,
            default: true,
        },
        maxDevices: {
            type: Number,
            default: 5,
            min: 1,
            max: 20,
        },
        suspiciousActivityCount: {
            type: Number,
            default: 0,
        },
        lastSecurityReview: Date,
    },
}, { timestamps: true });
userSchema.static('getNewCustomersPerDay', function (daysBack = 7) {
    // Calculate start and end dates
    const endDate = new Date();
    endDate.setHours(23, 59, 59, 999);
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - daysBack);
    startDate.setHours(0, 0, 0, 0);
    return this.aggregate([
        {
            $match: {
                createdAt: {
                    $gte: startDate,
                    $lte: endDate,
                },
                role: constants_1.default.USERROLE.CUSTOMER, // Only count customers
            },
        },
        {
            $group: {
                _id: {
                    date: {
                        $dateToString: {
                            format: '%Y-%m-%d',
                            date: '$createdAt',
                            timezone: 'Asia/Kathmandu',
                        },
                    },
                    dayOfWeek: { $dayOfWeek: '$createdAt' },
                },
                newCustomers: { $sum: 1 },
                customerDetails: {
                    $push: {
                        name: '$name',
                        email: '$email',
                        phone: '$phone',
                        address: '$address',
                    },
                },
            },
        },
        {
            $project: {
                _id: 0,
                date: '$_id.date',
                dayOfWeek: {
                    $switch: {
                        branches: [
                            { case: { $eq: ['$_id.dayOfWeek', 1] }, then: 'Sunday' },
                            { case: { $eq: ['$_id.dayOfWeek', 2] }, then: 'Monday' },
                            { case: { $eq: ['$_id.dayOfWeek', 3] }, then: 'Tuesday' },
                            { case: { $eq: ['$_id.dayOfWeek', 4] }, then: 'Wednesday' },
                            { case: { $eq: ['$_id.dayOfWeek', 5] }, then: 'Thursday' },
                            { case: { $eq: ['$_id.dayOfWeek', 6] }, then: 'Friday' },
                            { case: { $eq: ['$_id.dayOfWeek', 7] }, then: 'Saturday' },
                        ],
                        default: 'Unknown',
                    },
                },
                newCustomers: 1,
                customerDetails: 1,
            },
        },
        {
            $sort: { date: 1 },
        },
    ]);
});
// Add a method to get customer growth metrics
userSchema.static('getCustomerGrowthMetrics', function (daysBack = 30) {
    const endDate = new Date();
    endDate.setHours(23, 59, 59, 999);
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - daysBack);
    startDate.setHours(0, 0, 0, 0);
    return this.aggregate([
        {
            $match: {
                role: constants_1.default.USERROLE.CUSTOMER,
            },
        },
        {
            $facet: {
                totalCustomers: [{ $count: 'count' }],
                newCustomers: [
                    {
                        $match: {
                            createdAt: {
                                $gte: startDate,
                                $lte: endDate,
                            },
                        },
                    },
                    { $count: 'count' },
                ],
                activeCustomers: [
                    {
                        $match: {
                            lastLogin: {
                                $gte: startDate,
                                $lte: endDate,
                            },
                            isActive: true,
                        },
                    },
                    { $count: 'count' },
                ],
                verifiedCustomers: [
                    {
                        $match: {
                            isVerified: true,
                        },
                    },
                    { $count: 'count' },
                ],
            },
        },
        {
            $project: {
                totalCustomers: { $arrayElemAt: ['$totalCustomers.count', 0] },
                newCustomers: { $arrayElemAt: ['$newCustomers.count', 0] },
                activeCustomers: { $arrayElemAt: ['$activeCustomers.count', 0] },
                verifiedCustomers: { $arrayElemAt: ['$verifiedCustomers.count', 0] },
            },
        },
    ]);
});
// Add indexes for facial recognition and device management queries
userSchema.index({ 'facialRecognition.isEnrolled': 1 }); // Find enrolled users
userSchema.index({ devices: 1 }); // User device lookups
userSchema.index({ trustedDevices: 1 }); // Trusted device queries
userSchema.index({ primaryDevice: 1 }); // Primary device lookups
userSchema.index({ 'securityProfile.deviceTrustRequired': 1 }); // Security policy queries
exports.User = mongoose_1.default.model(constants_1.default.DB.USER, userSchema);
