"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const apollo_server_express_1 = require("apollo-server-express");
const typeDefs = (0, apollo_server_express_1.gql) `
  type ProductPaginationResult {
    products: [Product!]!
    totalCount: Int!
    hasMore: Boolean!
    currentPage: Int!
    totalPages: Int!
  }
  input ProductPaginationInput {
    page: Int = 1
    limit: Int = 10
  }
  input CategoryInput {
    page: Int = 1
    limit: Int = 10
    categoryId: ID
    subCategory: ID
    brand:ID
    sortBy: String
    sortOrder: Int
    priceRange: Int
    attributes: [String]
    tags: [String]
  }
  type TopProducts {
    totalQuantity: Int!
    totalOrders: Int!
    product: Product!
  }
  extend type Query {
    getProduct(id: ID!): Product
    getAllProducts(pagination: ProductPaginationInput): ProductPaginationResult!
    getProductsByCategory(input: CategoryInput!): ProductPaginationResult
    getCategorizedProductsByBadges(badges: [String!], limit: Int): [BadgeCategory!]!
    getTopProducts:[TopProducts]
  }
  type BadgeCategory {
    badge: String!
    products: [Product!]!
  }
  type CategoryProducts {
    category: Category!
    products: [Product!]!
  }
  type ProductAttribute {
    name: String!
    value: String!
    unit: String
    color: String
    price: Float
    totalStock: Int
    remainingStock: Int
    usedStock: Int
    reorderPoint: Float
  }
  type attributeDetails {
    name: String
    quantity: Float
    remainingStock: Float
    totalStock: Float
    usedStock: Float
    price: Float
    unit: String
    color: String
    value: String
    reorderPoint: Float
  }
  type Inventory {
    attributeDetails: attributeDetails
    unit: String
    reorderPoint: Float
    remainingStock: Float
    totalStock: Float
    usedStock: Float
  }

  type Product {
    _id: ID!
    name: String!
    description: String!
    sellingPrice: Float!
    sku: String!
    category: Category
    subCategory: SubCategory
    badges: [String!]!
    isFeatured: Boolean!
    featuredPriority: Int
    attributeValue:Int
    attributeUnit:String
    attributes: [ProductAttribute!]!
    brand: Brand
    metaTitle: String
    metaDescription: String
    images: [String!]
    featuredImage: String
    reviews: [Review!]
    status: String
    inventoryDetails: Inventory
    tags: [String!]!
    searchKeywords: [String!]!
    averageRating: Float
    numberOfReviews: Int
    isActive:Boolean
    createdAt: String!
    updatedAt: String!
    discountPrice: Int
  }
`;
exports.default = typeDefs;
