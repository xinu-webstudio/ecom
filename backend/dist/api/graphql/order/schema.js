"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const apollo_server_express_1 = require("apollo-server-express");
const orderGraphSchema = (0, apollo_server_express_1.gql) `
  type OrderAttributes {
    name: String
    value: String
    quantity: Int
    price: Int
  }
  type OrderProducts {
    product: Product
    quantity: Int
    attributes: OrderAttributes
  }

  type Cancellation {
    reason: String
    date: String
  }
  type AppliedDiscount {
    discountRule: ID
    discountAmount: Float
    discountType: String
    reason: String
  }

  type Order {
    _id: ID
    customer: User
    shippingAddress: ShippingAddress
    billingAddress: BillingAddress
    orderedProducts: [OrderProducts]
    orderStatus: String
    billDetails: BillDetails
    orderTimeline: OrderTimeline
    totalAmount: Float
    paymentStatus: String
    deliveryPerson: User
    transactionDetails: TransactionDetails
    createdAt: String
    updatedAt: String
    cancellation: Cancellation
    deliveryStatus: String
  }

  type ShippingAddress {
    fullname: String
    address: String
    landmark: String
    phone: String
    email: String
  }

  type BillingAddress {
    fullname: String
    address: String
    landmark: String
    phone: String
    email: String
  }

  type BillDetails {
    subTotalItemPrice: Float
    shippingCost: Float
    discount: Float
    coupon: [Coupon]
    appliedDiscounts: [AppliedDiscount]
    totalDiscountAmount: Float
    totalBill: Float
  }
  type driverCancellation {
    by: ID
    date: String
    reason: String
  }
  type OrderTimeline {
    orderCreated: String
    orderConfirmation: String
    canceled: driverCancellation
    pickUp: String
    deliveryAssignment: String
    outForDelivery: String
    orderHandOver: String
    deliveryCompletion: String
  }

  type TransactionDetails {
    image: String
    transactionId: String
    payment: Float
    remainingPayment: Float
    paymentMethod: String
  }

  extend type Query {
    getOrder(id: ID): Order
    getAllOrders(pagination: PaginationArgs): OrderPaginationResponse
    fetchOrdersByPaymentMethod(
      pagination: PaginationArgs
    ): OrderPaginationResponse
  }

  type OrderPaginationResponse {
    orders: [Order]
    totalCount: Int
    hasMore: Boolean
    currentPage: Int
    totalPages: Int
  }

  input PaginationArgs {
    page: Int = 1
    limit: Int = 10
    orderStatus: String
    paymentMethod: String
    deliveryStatus: String
    paymentStatus: String
  }
`;
exports.default = orderGraphSchema;
