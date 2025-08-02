import { Coupon } from "../../models/coupons.model";

const resolvers = {
  Query: {
    // Fetch a single coupon by ID
    getCoupon: async (_: any, { id }: { id: string }) => {
      try {
        const coupon = await Coupon.findById(id);
        if (!coupon) {
          throw new Error('Coupon not found');
        }
        return coupon;
      } catch (error) {
        console.error('Error fetching coupon:', error);
        throw error;
      }
    },

    // Fetch all coupons
    getCoupons: async () => {
      try {
        return await Coupon.find().sort('-createdAt');;
      } catch (error) {
        console.error('Error fetching coupons:', error);
        throw error;
      }
    },
  },
}
export default resolvers