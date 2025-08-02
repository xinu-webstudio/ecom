import { Product } from "../../models/product.model";
import { PurchaseModel as Purchase } from "../../models/purchase.model";

const resolvers = {
  Query: {
    getPurchase: async (_: any, { id }: { id: string }) => {
      try {
        const purchase = await Purchase.findById(id).populate("products.product").populate('supplier').exec();
        if (!purchase) {
          throw new Error("Purchase not found");
        }
        return purchase;
      } catch (error: any) {
        throw new Error(`Error fetching purchase: ${error.message}`);
      }
    },
    getAllPurchases: async () => {
      try {
        const purchase = await Purchase.find().populate("products.product").populate("supplier").sort('-createdAt').exec();
        if (!purchase) {
          throw new Error("Purchase not found");
        }
        return purchase;
      } catch (error: any) {
        throw new Error(`Error fetching purchases: ${error.message}`);
      }
    },
  },
};
export default resolvers;
