import { gql } from "apollo-server-express";

const categoryTypeDefs = gql`
  type SubCategory {
    _id: ID
    name: String
    description: String
    isActive: Boolean
    images: [String]
  }

  type Category {
    _id: ID
    name: String
    description: String
    isActive: Boolean
    images: [String]
    subCategories: [SubCategory]
    priority: Int
  }

  type Query {
    getCategory(id: ID!): Category
    getAllCategories: [Category!]!
  }
`;
export default categoryTypeDefs;
