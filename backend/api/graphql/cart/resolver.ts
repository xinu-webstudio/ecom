import cartModel from "../../models/cart.model";
import mongoose from "mongoose";

const resolvers = {
  Query: {
    // Resolver to get all carts
    getAllCarts: async () => {
      try {
        return cartModel.find().populate("products.product").populate("user").sort('-createdAt');;
      } catch (error) {
        console.error("Error fetching all carts:", error);
        throw new Error("Failed to fetch carts");
      }
    },
    getByUserId: async (_: any, { id }: any) => {
      try {
        // Validate if id is a valid ObjectId
        if (!mongoose.Types.ObjectId.isValid(id)) {
          throw new Error('Invalid user ID format');
        }

        const cart = await cartModel
            .findOne({ user: id })
            .populate({
              path: 'products.product',
            })
            .populate({
              path: 'user',
            })
            .lean();

        if (!cart) {
          throw new Error('Cart not found');
        }

        return cart;
      } catch (error) {
        console.error('Error fetching cart by ID:', error);
        throw error instanceof Error ? error : new Error('Failed to fetch cart');
      }
    },
    // Resolver to get a cart by ID
    getCartById: async (_: any, { id }: any) => {
      try {
        const cart = await cartModel
          .findById(id)
          .populate({path:"products.product",populate:{path:"category brand"}})
          .populate("user"); // Populate product details if needed
        if (!cart) {
          throw new Error("Cart not found");
        }
        return cart;
      } catch (error) {
        console.error("Error fetching cart by ID:", error);
        throw new Error("Failed to fetch cart");
      }
    },
  },
};

export default resolvers;
