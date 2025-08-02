import {Review} from "../../models/review.model";

export const resolvers = {
    Query: {
        // Get all reviews
        review: async (_: any, {id}: { id: string }) => {
            return Review.findById(id).populate('product').populate('user');
        },

        // Get a review by ID
        reviews: async () => {
            return Review.find().populate('product').populate('user');
        },

        // Get reviews by user ID
        reviewsByProduct: async (_: any, {productId}: { productId: string }) => {
            return Review.find({product: productId}).populate('product').populate('user');
        },

        // Get reviews by product ID
        reviewsByUser: async (_: any, {userId}: { userId: string }) => {
            return Review.find({user: userId}).populate('product').populate('user');
        },
    },
}
export default resolvers;