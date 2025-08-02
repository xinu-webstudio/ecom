"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderAttributesSchema = exports.OrderedProductSchema = exports.OrderSchema = void 0;
const zod_1 = require("zod");
// Define sub-schemas
const AddressSchema = zod_1.z.object({
    fullname: zod_1.z.string(),
    address: zod_1.z.string(),
    landmark: zod_1.z.string(),
    phone: zod_1.z.string(),
    email: zod_1.z.string().email(),
});
// Order Attributes Schema
const OrderAttributesSchema = zod_1.z.object({
    name: zod_1.z.string(),
    value: zod_1.z.union([zod_1.z.string(), zod_1.z.number()]),
    quantity: zod_1.z.number().min(1)
}).optional().nullable();
exports.OrderAttributesSchema = OrderAttributesSchema;
// Ordered Product Schema
const OrderedProductSchema = zod_1.z.object({
    product: zod_1.z.string(), // Product ID
    quantity: zod_1.z.number().min(1),
    attributes: OrderAttributesSchema
});
exports.OrderedProductSchema = OrderedProductSchema;
const BillDetailsSchema = zod_1.z.object({
    subTotalItemPrice: zod_1.z.number().optional(),
    shippingCost: zod_1.z.number().optional(),
    discount: zod_1.z.number().optional(),
    voucher: zod_1.z.number().optional(),
    totalBill: zod_1.z.number().optional(),
    loyaltyPointsUsed: zod_1.z.number().min(0).optional(),
    loyaltyPointsDiscount: zod_1.z.number().min(0).optional(),
});
const OrderTimelineSchema = zod_1.z.object({
    orderCreated: zod_1.z.date(),
    orderConfirmation: zod_1.z.date().nullable().default(null),
    packingDate: zod_1.z.date().nullable().default(null),
    deliveryAssignment: zod_1.z.date().nullable().default(null),
    outForDelivery: zod_1.z.date().nullable().default(null),
    orderHandOver: zod_1.z.date().nullable().default(null),
    deliveryCompletion: zod_1.z.date().nullable().default(null),
});
const TransactionDetailsSchema = zod_1.z.object({
    image: zod_1.z.string().optional(),
    transactionId: zod_1.z.string().optional(),
    payment: zod_1.z.number().optional(),
    remainingPayment: zod_1.z.number().optional(),
    paymentMethod: zod_1.z.string().optional(),
});
// Main Order Schema
const OrderSchema = zod_1.z.object({
    customer: zod_1.z.string(),
    shippingAddress: AddressSchema,
    billingAddress: AddressSchema,
    orderedProducts: zod_1.z.array(OrderedProductSchema), // Array of ordered products with proper structure
    orderStatus: zod_1.z.string().default("PENDING"),
    billDetails: BillDetailsSchema.optional(),
    orderTimeline: OrderTimelineSchema.optional(),
    totalAmount: zod_1.z.number().min(0),
    paymentStatus: zod_1.z.string().default("PENDING"),
    deliveryPerson: zod_1.z.string().optional(), // Assuming deliveryPerson is a string (ObjectId)
    transactionDetails: TransactionDetailsSchema.optional(),
    cancellation: zod_1.z.object({
        reason: zod_1.z.string(),
        date: zod_1.z.date(),
    }).optional(),
    loyaltyPointsToUse: zod_1.z.number().min(0).optional(),
    skipDeliveryFee: zod_1.z.boolean().optional()
});
exports.OrderSchema = OrderSchema;
