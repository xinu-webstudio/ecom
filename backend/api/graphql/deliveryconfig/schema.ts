import { gql } from "apollo-server-express";

const deliverySchema = gql`
  type FlatRate {
    _id: ID!
    title: String
    description: String
    flatRate: Float
    isActive: Boolean
    type: String
  }

  type DistanceRate {
    _id: ID!
    perKm: Float
    fee: Float
    type: String
  }

  type MinimumThreshold {
    _id: ID!
    below: Float
    charge: Float
    isActive: Boolean
  }

  type FreeDeliveryThreshold {
    _id: ID!
    above: Float
    charge: Float
    isActive: Boolean
  }

  type DeliveryFee {
    _id: ID!
    flat: [FlatRate]
    distance: [DistanceRate]
  }

  extend type Query {
    getFlatRates: [FlatRate]
    getDistanceRates: [DistanceRate]
    getMinimumThresholds: [MinimumThreshold]
    getFreeDeliveryThresholds: [FreeDeliveryThreshold]
  }
`;
export default deliverySchema;
