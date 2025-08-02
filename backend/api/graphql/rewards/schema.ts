import { gql } from "apollo-server-express";
 const typeDefs = gql`
  type PurchaseReward {
    _id: ID!
    isActive: Boolean!
    earned: Earned!
    equivalence: Equivalence!
  }

  type Earned {
    point: Int!
    cash: Float!
  }

  type Equivalence {
    point: Int!
    cash: Float!
  }

  type PointPerReferral {
    _id: ID!
    isActive: Boolean!
    point: Int!
    cash: Float!
  }

  extend type Query {
    getPurchaseRewards: [PurchaseReward]
    getPointPerReferrals: [PointPerReferral]
  }
  
`;
export default typeDefs;