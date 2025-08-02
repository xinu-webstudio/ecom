// src/graphql/resolvers/supplier.resolver.ts
import { Supplier } from "../../models/supplier.model";

const supplierResolvers = {
  Query: {
    getAllSuppliers: async () => {
      return await Supplier.find().populate("products").exec();

    },
    getSupplier: async (_: any, { id }: { id: string }) => {
      const supplier = await Supplier.findById(id).populate("products").exec();
      if (!supplier) throw new Error("Supplier not found");
      return {
        ...supplier.toObject(),
        createdAt: supplier.createdAt.toISOString(),
        updatedAt: supplier.updatedAt.toISOString(),
      };
    },
  },
};
export default supplierResolvers;
