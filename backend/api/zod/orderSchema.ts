import { z } from "zod";


// Define sub-schemas
const AddressSchema = z.object({
    fullname: z.string(),
    address: z.string(),
    landmark: z.string(),
    phone: z.string(),
    email: z.string().email(),
});

// Order Attributes Schema
const OrderAttributesSchema = z.object({
    name: z.string(),
    value: z.union([z.string(), z.number()]),
    quantity: z.number().min(1)
}).optional().nullable();

// Ordered Product Schema
const OrderedProductSchema = z.object({
    product: z.string(), // Product ID
    quantity: z.number().min(1),
    attributes: OrderAttributesSchema
});


const BillDetailsSchema = z.object({
    subTotalItemPrice: z.number().optional(),
    shippingCost: z.number().optional(),
    discount: z.number().optional(),
    voucher: z.number().optional(),
    totalBill: z.number().optional(),
    loyaltyPointsUsed: z.number().min(0).optional(),
    loyaltyPointsDiscount: z.number().min(0).optional(),
});

const OrderTimelineSchema = z.object({
    orderCreated: z.date(),
    orderConfirmation: z.date().nullable().default(null),
    packingDate: z.date().nullable().default(null),
    deliveryAssignment: z.date().nullable().default(null),
    outForDelivery: z.date().nullable().default(null),
    orderHandOver: z.date().nullable().default(null),
    deliveryCompletion: z.date().nullable().default(null),
});

const TransactionDetailsSchema = z.object({
    image: z.string().optional(),
    transactionId: z.string().optional(),
    payment: z.number().optional(),
    remainingPayment: z.number().optional(),
    paymentMethod: z.string().optional(),
});

// Main Order Schema
const OrderSchema = z.object({
    customer: z.string(),
    shippingAddress: AddressSchema,
    billingAddress: AddressSchema,
    orderedProducts: z.array(OrderedProductSchema), // Array of ordered products with proper structure
    orderStatus: z.string().default("PENDING"),
    billDetails: BillDetailsSchema.optional(),
    orderTimeline: OrderTimelineSchema.optional(),
    totalAmount: z.number().min(0),
    paymentStatus: z.string().default("PENDING"),
    deliveryPerson: z.string().optional(), // Assuming deliveryPerson is a string (ObjectId)
    transactionDetails: TransactionDetailsSchema.optional(),
    cancellation: z.object({
        reason: z.string(),
        date: z.date(),
    }).optional(),
    loyaltyPointsToUse: z.number().min(0).optional(),
    skipDeliveryFee: z.boolean().optional()
});

// Export the schema
export { OrderSchema, OrderedProductSchema, OrderAttributesSchema };