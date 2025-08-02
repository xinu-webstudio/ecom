// typeDefs.ts - GraphQL Schema for Purchase Returns

import { gql } from 'apollo-server-express';

const purchaseReturnTypeDefs = gql`
  type ReturnedProductAttribute {
    name: String
    price: Float
    refundAmount: Float
    quantity: Float
    value: String
    expiryDate: String
  }

  type ReturnedProduct {
    product: Product
    quantity: Float
    price: Float
    refundAmount: Float
    attributes: [ReturnedProductAttribute]
    expiryDate: String
    reason: String
  }

  type PurchaseReturn {
    id: ID!
    returnNo: String
    originalPurchase: Purchase
    products: [ReturnedProduct]
    supplier: Supplier
    totalRefundAmount: Float
    returnDate: String
    notes: String
    createdAt: String
    updatedAt: String
  }

  extend type Query {
    purchaseReturn(id: ID!): PurchaseReturn
    purchaseReturns(limit: Int, offset: Int): [PurchaseReturn]
    purchaseReturnsByPurchaseId(purchaseId: ID!): [PurchaseReturn]
  }
`;
export default purchaseReturnTypeDefs