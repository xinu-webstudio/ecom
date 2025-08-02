import { gql } from "apollo-server-express";
const purchaseSchema = gql`
  type Attribute {
    name: String
    price: Float
    quantity: Int
    expiryDate: String
    paidAmount: Float
  }
  type Products{
    product: Product
    quantity: Int
    price: Float,
    paidAmount: Int
    attributes: [Attribute]
    expiryDate: String
  }
  type Purchase {
    _id: ID!
    billNo: String
    products:[Products]
    supplier: Supplier
    discount: Float
    discountType: String
    totalAmount:Float
    paid: Float
    createdAt: String
    updatedAt: String
  }
  extend type Query {
    getPurchase(id: ID!): Purchase
    getAllPurchases: [Purchase!]!
  }
`;
export default purchaseSchema;
