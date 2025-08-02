// import { mergeSchemas } from "@graphql-tools/schema";
// import { mergeResolvers } from "@graphql-tools/merge";
// import { logger } from "../../utils/logger";
// import { gql } from "apollo-server-express";
// import * as glob from "glob";
// import path from "path";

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
import { mergeSchemas } from "@graphql-tools/schema";
import productSchema from "./product/schema";
import productResolver from "./product/resolver";
import categorySchema from "./product/category/schema";
import categoryResolver from "./product/category/resolver";
import supplierSchema from "./supplier/schema";
import supplierResolver from "./supplier/resolver";
import userSchema from "./user/schema";
import userResolver from "./user/resolver";
import attributesSchema from "./attributes/schema";
import attributeResolver from "./attributes/resolver";
import deliveryConfigSchema from "./deliveryconfig/schema";
import deliveryConfigResolvers from "./deliveryconfig/resolver";
import orderSchema from "./order/schema";
import orderResolver from "./order/resolver";
import rewardSchema from "./rewards/schema";
import rewardResolver from "./rewards/resolver";
import reviewResolver from "./review/resolver";
import reviewSchema from "./review/schema";
import couponSchema from "./coupons/schema";
import couponResolver from "./coupons/resolver";
import expenseResolver from "./expense/resolver";
import expenseSchema from "./expense/schema";
import purchaseSchema from "./purchase/schema";
import purchaseResolver from "./purchase/resolver";
import cartSchema from "./cart/schema";
import cartResolver from "./cart/resolver";
import inventorySchema from "./dashboard/schema";
import inventoryResolver from "./dashboard/resolver";
import bannerSchema from "./banner/schema";
import bannerResolver from "./banner/resolver";
import cashflowSchema from "./cashflow/schema";
import cashflowResolver from "./cashflow/resolver";
import companySchema from "./company/schema";
import companyResolver from "./company/resolver";
import profitlossSchema from "./profitloss/schema";
import profitlossResolver from "./profitloss/resolver";
import reportSchema from "./reports/schema";
import reportResolver from "./reports/resolver";
import purchaseReturnSchema from "./purchase-return/schema";
import purchaseReturnResolver from "./purchase-return/resolver";
import discountSchema from "./discount/schema";
import discountResolver from "./discount/resolver";
import pointTransactionSchema from "./pointTransaction/schema";
import pointTransactionResolver from "./pointTransaction/resolver";
// Combine schemas and resolvers
const combinedSchema = mergeSchemas({
  typeDefs: [
    productSchema,
    categorySchema,
    supplierSchema,
    userSchema,
    attributesSchema,
    deliveryConfigSchema,
    orderSchema,
    rewardSchema,
    reviewSchema,
    couponSchema,
    expenseSchema,
    purchaseSchema,
    cartSchema,
    inventorySchema,
    bannerSchema,
    cashflowSchema,
    profitlossSchema,
    reportSchema,
    companySchema,
    purchaseReturnSchema,
    discountSchema,
    pointTransactionSchema
  ],
  resolvers: [
    productResolver,
    categoryResolver,
    supplierResolver,
    userResolver,
    companyResolver,
    attributeResolver,
    deliveryConfigResolvers,
    orderResolver,
    rewardResolver,
    reviewResolver,
    couponResolver,
    expenseResolver,
    purchaseResolver,
    cartResolver,
    inventoryResolver,
    bannerResolver,
    cashflowResolver,
    profitlossResolver,
    reportResolver,
    purchaseReturnResolver,
    discountResolver,
    pointTransactionResolver
  ],
});

// Export the combined schema
export default combinedSchema;
