"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// types.graphql.ts
const apollo_server_express_1 = require("apollo-server-express");
const typeDefs = (0, apollo_server_express_1.gql) `
  type Brand {
    _id: ID
    name: String
    isActive: Boolean
    category: [Category]
  }

  type DiscountBrand {
    _id: ID
    brand: Brand
    isActive: Boolean
    product: Product
    discount: Float
    type: String
    startDate: String
    endDate: String
  }
  
  type DiscountCategory {
    _id: ID
    category: Category
    isActive: Boolean
    subCategory: SubCategory
    discount: Float
    type: String
    startDate: String
    endDate: String
  }

  type DiscountIndividual {
    _id: ID
    product: Product
    isActive: Boolean
    discount: Float
    type: String
    startDate: String
    endDate: String
  }

  type DiscountPoints {
    point: Float
    amount: Float
  }

  type Voucher {
    _id: ID
    code: String
    isActive: Boolean
    discount: Float
    type: String
    startDate: String
    endDate: String
  }

  type Discounts {
    brands: [DiscountBrand]
    category: [DiscountCategory]
    individual: [DiscountIndividual]
    points: DiscountPoints
  }

  input BrandInput {
    name: String
    isActive: Boolean
    category: [ID]
  }

  input DiscountBrandInput {
    brandName: String
    isActive: Boolean
    product: ID
    discount: Float
    type: String
    startDate: String
    endDate: String
  }

  input DiscountCategoryInput {
    category: ID
    isActive: Boolean
    subCategory: ID
    discount: Float
    type: String
    startDate: String
    endDate: String
  }

  input DiscountIndividualInput {
    product: ID
    isActive: Boolean
    discount: Float
    type: String
    startDate: String
    endDate: String
  }

  input DiscountPointsInput {
    point: Float
    amount: Float
  }

  input VoucherInput {
    code: String
    isActive: Boolean
    discount: Float
    type: String
    startDate: String
    endDate: String
  }

  extend type Query {
    getBrands: [Brand]
    getBrand(id: ID): Brand
    getVouchers: [Voucher]
    getVoucher(id: ID): Voucher
    getDiscountBrands: [DiscountBrand]
    getDiscountCategories: [DiscountCategory]
    getDiscountIndividuals: [DiscountIndividual]
  }
`;
exports.default = typeDefs;
