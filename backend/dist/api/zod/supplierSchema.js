"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const zod_1 = require("zod");
const BankDetailsSchema = zod_1.z.object({
    accountHolderName: zod_1.z.string(),
    accountNumber: zod_1.z.string(),
    bankName: zod_1.z.string(),
    branch: zod_1.z.string(),
    paymentTerms: zod_1.z.string(),
});
const SupplierSchema = zod_1.z.object({
    name: zod_1.z.string(),
    description: zod_1.z.string().optional(),
    email: zod_1.z.string().email(),
    phone: zod_1.z.string(),
    businessType: zod_1.z.string(),
    contactPerson: zod_1.z.object({
        name: zod_1.z.string(),
        phone: zod_1.z.string(),
        email: zod_1.z.string().email(),
    }).optional(),
    addresses: zod_1.z.object({
        district: zod_1.z.string(),
        address: zod_1.z.string(),
        province: zod_1.z.string(),
    }),
    businessInfo: zod_1.z.object({
        company: zod_1.z.string(),
        PAN: zod_1.z.string(),
    }),
    bankDetails: BankDetailsSchema,
    products: zod_1.z.array(zod_1.z.string()).optional(),
    logo: zod_1.z.string().optional(),
});
exports.default = SupplierSchema;
