"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const apollo_server_express_1 = require("apollo-server-express");
const bannerSchema = (0, apollo_server_express_1.gql) `
  type Banner {
    _id: ID!
    title: String
    description: String
    image: String
    mobImage: String
    category: Category
    subCategory: SubCategory
    brand: Brand
    product: Product
    priority: Int
    locations: [String]
    type: String
    timer:Int
  }

  extend type Query {
    # Get a banner by its ID
    getBannerById(id: ID!): Banner

    # Get all banners, optionally sorted by priority
    getAllBanners(sortByPriority: Boolean): [Banner]
    # Get banners by product ID, optionally sorted by priority
    getBannersByProductId(productId: ID!, sortByPriority: Boolean): [Banner]

    # Get banners by category ID, optionally sorted by priority
    getBannersByCategoryId(categoryId: ID!, sortByPriority: Boolean): [Banner]

    # Get banners by subcategory ID, optionally sorted by priority
    getBannersBySubCategoryId(
      subCategoryId: ID!
      sortByPriority: Boolean
    ): [Banner]
  }
`;
exports.default = bannerSchema;
