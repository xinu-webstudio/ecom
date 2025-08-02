"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// src/graphql/schema/supplier.schema.ts
const apollo_server_express_1 = require("apollo-server-express");
const supplierSchema = (0, apollo_server_express_1.gql) `
  type BankDetails {
    accountHolderName: String
    accountNumber: String
    bankName: String
    branch: String
    paymentTerms: String
  }

  # Define the ContactPerson type
  type ContactPerson {
    name: String
    designation: String
    phone: String
    email: String
  }
  
  # Define the BusinessInfo type
  type BusinessInfo {
    company: String
    PAN: String
  }

  type Addressess{
    district:String
    address:String
    province:String
  }

  # Define the Supplier type
  type Supplier {
    _id: ID
    name: String
    description: String
    email: String
    phone: String
    businessType: String
    contactPerson: ContactPerson
    addresses: Addressess
    address:String
    businessInfo: BusinessInfo
    bankDetails: BankDetails
    products: [Product]
    logo: String
    createdAt: String
    updatedAt: String
  }

  extend type Query {
    getSupplier(id: ID!): Supplier
    getAllSuppliers: [Supplier]
  }
`;
exports.default = supplierSchema;
