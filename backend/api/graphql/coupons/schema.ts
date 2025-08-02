import {gql} from "apollo-server-express"
const couponSchema = gql`
type Coupon {
  _id: ID
  couponCode: String
  couponType: String
  value: Float
  minPurchase: Float
  maxUsage: Int
  perUserLimit: Int
  expiresOn: String
  status: String
  productRestrictions: [String]
  createdAt: String
  updatedAt: String
}

type Query
  {
getCoupon(id: ID!): Coupon
  getCoupons: [Coupon]
  }`
export default couponSchema;