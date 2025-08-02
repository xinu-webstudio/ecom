import { gql } from "apollo-server-express";
const cartSchema = gql`
  type CartProduct {
    quantity: Int
    product: Product
    variant: String
    price: Int
  }

  type Cart {
    _id: ID!
    products: [CartProduct!]
    user: User
    deliveryCharge: Int
  }

  extend type Query {
    getAllCarts: [Cart!]
    getCartById(id: ID!): Cart
    getByUserId(id: ID!): Cart
  }
`;
export default cartSchema;
