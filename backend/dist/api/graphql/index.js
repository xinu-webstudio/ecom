"use strict";
// import { mergeSchemas } from "@graphql-tools/schema";
// import { mergeResolvers } from "@graphql-tools/merge";
// import { logger } from "../../utils/logger";
// import { gql } from "apollo-server-express";
// import * as glob from "glob";
// import path from "path";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// const loadGraphQLSchemaAndResolvers = () => {
//   const loadFiles = (pattern: string, type: "schema" | "resolver"): any[] => {
//     const files: any[] = [];
//     const fullPath = path.resolve(__dirname, `./**/${type}.{ts,js}`)
//
//     glob.sync(fullPath).forEach((file: string) => {
//       try {
//         const module = require(file).default;
//         if (module) {
//           files.push(module);
//         } else {
//           logger.warn(`File ${file} does not export a ${type}`);
//         }
//       } catch (err: any) {
//         logger.error(`Error loading ${type} file ${file}: ${err.message}`);
//       }
//     });
//
//     return files;
//   };
//
//   const typeDefs = loadFiles("schema", "schema");
//   const resolvers = loadFiles("resolver", "resolver");
//
//   // Fallback schemas and resolvers
//   const fallbackTypeDefs =
//     typeDefs.length === 0
//       ? [
//           gql`
//             type Query {
//               _empty: String
//             }
//           `,
//         ]
//       : typeDefs;
//
//   const fallbackResolvers =
//     resolvers.length === 0
//       ? [{ Query: { _empty: () => "This is a fallback resolver." } }]
//       : resolvers;
//
//   return mergeSchemas({
//     typeDefs: fallbackTypeDefs,
//     resolvers: mergeResolvers(fallbackResolvers),
//   });
// };
//
// export default loadGraphQLSchemaAndResolvers;
const schema_1 = require("@graphql-tools/schema");
const schema_2 = __importDefault(require("./product/schema"));
const resolver_1 = __importDefault(require("./product/resolver"));
const schema_3 = __importDefault(require("./product/category/schema"));
const resolver_2 = __importDefault(require("./product/category/resolver"));
const schema_4 = __importDefault(require("./supplier/schema"));
const resolver_3 = __importDefault(require("./supplier/resolver"));
const schema_5 = __importDefault(require("./user/schema"));
const resolver_4 = __importDefault(require("./user/resolver"));
const schema_6 = __importDefault(require("./attributes/schema"));
const resolver_5 = __importDefault(require("./attributes/resolver"));
const schema_7 = __importDefault(require("./deliveryconfig/schema"));
const resolver_6 = __importDefault(require("./deliveryconfig/resolver"));
const schema_8 = __importDefault(require("./order/schema"));
const resolver_7 = __importDefault(require("./order/resolver"));
const schema_9 = __importDefault(require("./rewards/schema"));
const resolver_8 = __importDefault(require("./rewards/resolver"));
const resolver_9 = __importDefault(require("./review/resolver"));
const schema_10 = __importDefault(require("./review/schema"));
const schema_11 = __importDefault(require("./coupons/schema"));
const resolver_10 = __importDefault(require("./coupons/resolver"));
const resolver_11 = __importDefault(require("./expense/resolver"));
const schema_12 = __importDefault(require("./expense/schema"));
const schema_13 = __importDefault(require("./purchase/schema"));
const resolver_12 = __importDefault(require("./purchase/resolver"));
const schema_14 = __importDefault(require("./cart/schema"));
const resolver_13 = __importDefault(require("./cart/resolver"));
const schema_15 = __importDefault(require("./dashboard/schema"));
const resolver_14 = __importDefault(require("./dashboard/resolver"));
const schema_16 = __importDefault(require("./banner/schema"));
const resolver_15 = __importDefault(require("./banner/resolver"));
const schema_17 = __importDefault(require("./cashflow/schema"));
const resolver_16 = __importDefault(require("./cashflow/resolver"));
const schema_18 = __importDefault(require("./company/schema"));
const resolver_17 = __importDefault(require("./company/resolver"));
const schema_19 = __importDefault(require("./profitloss/schema"));
const resolver_18 = __importDefault(require("./profitloss/resolver"));
const schema_20 = __importDefault(require("./reports/schema"));
const resolver_19 = __importDefault(require("./reports/resolver"));
const schema_21 = __importDefault(require("./purchase-return/schema"));
const resolver_20 = __importDefault(require("./purchase-return/resolver"));
const schema_22 = __importDefault(require("./discount/schema"));
const resolver_21 = __importDefault(require("./discount/resolver"));
const schema_23 = __importDefault(require("./pointTransaction/schema"));
const resolver_22 = __importDefault(require("./pointTransaction/resolver"));
// Combine schemas and resolvers
const combinedSchema = (0, schema_1.mergeSchemas)({
    typeDefs: [
        schema_2.default,
        schema_3.default,
        schema_4.default,
        schema_5.default,
        schema_6.default,
        schema_7.default,
        schema_8.default,
        schema_9.default,
        schema_10.default,
        schema_11.default,
        schema_12.default,
        schema_13.default,
        schema_14.default,
        schema_15.default,
        schema_16.default,
        schema_17.default,
        schema_19.default,
        schema_20.default,
        schema_18.default,
        schema_21.default,
        schema_22.default,
        schema_23.default
    ],
    resolvers: [
        resolver_1.default,
        resolver_2.default,
        resolver_3.default,
        resolver_4.default,
        resolver_17.default,
        resolver_5.default,
        resolver_6.default,
        resolver_7.default,
        resolver_8.default,
        resolver_9.default,
        resolver_10.default,
        resolver_11.default,
        resolver_12.default,
        resolver_13.default,
        resolver_14.default,
        resolver_15.default,
        resolver_16.default,
        resolver_18.default,
        resolver_19.default,
        resolver_20.default,
        resolver_21.default,
        resolver_22.default
    ],
});
// Export the combined schema
exports.default = combinedSchema;
