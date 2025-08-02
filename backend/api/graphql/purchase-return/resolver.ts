import {PurchaseReturn} from "../../models/purchaseReturn.model";

const purchaseReturnResolvers = {
  Query: {
    // Get a single purchase return by ID
    purchaseReturn: async (_: any, { id }: { id: string }) => {
      try {
        const purchaseReturn = await PurchaseReturn.findById(id)
            .populate('originalPurchase')
            .populate('supplier')
            .populate('products.product');

        return purchaseReturn;
      } catch (error) {
        console.error('Error fetching purchase return:', error);
        throw new Error('Failed to fetch purchase return');
      }
    },

    // Get all purchase returns with pagination
    purchaseReturns: async (_: any, { limit = 10, offset = 0 }: { limit: number, offset: number }) => {
      try {
        const purchaseReturns = await PurchaseReturn.find()
            .populate('originalPurchase')
            .populate('supplier')
            .populate('products.product')
            .sort({ createdAt: -1 })
            .skip(offset)
            .limit(limit);

        return purchaseReturns;
      } catch (error) {
        console.error('Error fetching purchase returns:', error);
        throw new Error('Failed to fetch purchase returns');
      }
    },

    // Get purchase returns by original purchase ID
    purchaseReturnsByPurchaseId: async (_: any, { purchaseId }: { purchaseId: string }) => {
      try {
        const purchaseReturns = await PurchaseReturn.find({ originalPurchase: purchaseId })
            .populate('originalPurchase')
            .populate('supplier')
            .populate('products.product')
            .sort({ createdAt: -1 });

        return purchaseReturns;
      } catch (error) {
        console.error('Error fetching purchase returns by purchase ID:', error);
        throw new Error('Failed to fetch purchase returns by purchase ID');
      }
    }
  },
};
export default purchaseReturnResolvers;