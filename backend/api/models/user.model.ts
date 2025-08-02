import mongoose, { Document, Model, Schema } from 'mongoose';
import constants from '../constants';

export type AddressType = 'shipping' | 'billing' | 'both';
export interface Addresses {
  addressType: AddressType;
  city: string;
  isDefault: boolean;
  postalCode: string;
  state: string;
  streetAddress: string;
}
interface IVehicle {
  type: string;
  number: string;
  model: string;
  images: string[];
}
export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  address: string;
  addresses: [Addresses];
  cashCollected: number;
  cashHandover: number;
  citizenship?: string[];
  createdAt: Date;
  dob: string;
  email: string;
  gender: string;
  image?: string;
  isActive: boolean;
  isResetEmailVerified?: boolean;
  isVerified?: boolean;
  joinDate: String;
  lastLogin?: Date;
  license?: string;
  licenseNumber: string;
  name: string;
  orders: mongoose.Types.ObjectId[];
  password: string;
  phone: string;
  referralCode?: string;
  referredBy?: mongoose.Types.ObjectId;
  referredUsers: mongoose.Types.ObjectId[];
  resetPasswordToken?: string;
  resetPasswordTokenExpiresAt?: Date;
  reviews: mongoose.Types.ObjectId[];
  FCMToken: string;
  deleteAt: Date;
  role: string;
  status: string;
  driverRejectedMessage?: string;
  updatedAt: Date;
  billBook: string[];
  usedCoupons?: mongoose.Types.ObjectId[];
  loyaltyPoints?: number;
  collectedCoupons: string[];
  vehicle?: IVehicle;
  verificationToken?: string;
  verificationTokenExpiresAt?: Date;
  lastSeen: Date;

  // Facial Recognition Data
  facialRecognition?: {
    isEnrolled: boolean;
    faceDescriptors: number[][]; // Array of number arrays for MongoDB compatibility
    enrollmentDate?: Date;
    lastAuthenticationDate?: Date;
    authenticationCount: number;
    securitySettings: {
      requireLiveness: boolean;
      confidenceThreshold: number;
      maxAttempts: number;
    };
  };

  // Device Management
  devices: mongoose.Types.ObjectId[]; // References to DeviceInfo documents
  trustedDevices: mongoose.Types.ObjectId[]; // Subset of trusted devices
  primaryDevice?: mongoose.Types.ObjectId; // Most frequently used device

  // Security Settings
  securityProfile: {
    twoFactorEnabled: boolean;
    deviceTrustRequired: boolean;
    allowNewDevices: boolean;
    maxDevices: number;
    suspiciousActivityCount: number;
    lastSecurityReview?: Date;
  };

  getNewCustomersPerDay(): Promise<any>;
  getCustomerGrowthMetrics(): Promise<any[]>;
}
const vehicleSchema = new Schema({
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
const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, unique: true, required: true },
    dob: { type: String },
    gender: {
      type: String,
      enum: Object.values(constants.GENDER),
      required: true,
    },
    password: { type: String, select: false },
    status: {
      type: String,
      enum: [constants.USERSTATUS.ACTIVE, constants.USERSTATUS.INACTIVE],
      default: constants.USERSTATUS.ACTIVE,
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
      enum: Object.values(constants.USERROLE),
      default: constants.USERROLE.CUSTOMER,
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
          enum: Object.values(constants.ADDRESSTYPE),
        },
      },
    ],
    orders: [{ type: mongoose.Schema.Types.ObjectId, ref: constants.DB.ORDER }],
    cashCollected: {
      type: Number,
      default: 0,
      set: function (value: number) {
        return Math.round(value);
      },
      get: function (value: number) {
        return Math.round(value);
      },
    },
    cashHandover: {
      type: Number,
      default: 0,
      set: function (value: number) {
        return Math.round(value);
      },
      validate: {
        validator: function (value: number) {
          return Number.isInteger(value);
        },
        message: 'Cash handover must be an integer',
      },
    },
    usedCoupons: [
      { type: mongoose.Schema.Types.ObjectId, ref: constants.DB.COUPON },
    ],
    collectedCoupons: [
      { type: mongoose.Schema.Types.ObjectId, ref: constants.DB.COUPON },
    ],
    loyaltyPoints: { type: Number, default: 0 },
    reviews: [
      { type: mongoose.Schema.Types.ObjectId, ref: constants.DB.REVIEW },
    ],
    referredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: constants.DB.USER,
    },
    referredUsers: [
      { type: mongoose.Schema.Types.ObjectId, ref: constants.DB.USER },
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
        type: mongoose.Schema.Types.ObjectId,
        ref: 'DeviceInfo',
      },
    ],
    trustedDevices: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'DeviceInfo',
      },
    ],
    primaryDevice: {
      type: mongoose.Schema.Types.ObjectId,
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
  },
  { timestamps: true }
);
interface userModel extends Model<IUser> {
  getNewCustomersPerDay(): Promise<any>;
  getCustomerGrowthMetrics(): Promise<any>;
}

userSchema.static('getNewCustomersPerDay', function (daysBack: number = 7) {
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
        role: constants.USERROLE.CUSTOMER, // Only count customers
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
userSchema.static('getCustomerGrowthMetrics', function (daysBack: number = 30) {
  const endDate = new Date();
  endDate.setHours(23, 59, 59, 999);
  const startDate = new Date();
  startDate.setDate(endDate.getDate() - daysBack);
  startDate.setHours(0, 0, 0, 0);

  return this.aggregate([
    {
      $match: {
        role: constants.USERROLE.CUSTOMER,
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

export const User = mongoose.model<IUser, userModel>(
  constants.DB.USER,
  userSchema
);
