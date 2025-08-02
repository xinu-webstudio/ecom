"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const apollo_server_express_1 = require("apollo-server-express");
const reviewSchema = (0, apollo_server_express_1.gql) `
    type Review {
        _id: ID!
        product: Product
        user: User
        rating: Int
        reviewText: String
        isVerified: Boolean
        createdAt: String
        updatedAt: String
    }

    extend type Query {
        # Get all reviews
        reviews: [Review!]!

        # Get a review by ID
        review(id: ID!): Review

        # Get reviews by user ID
        reviewsByUser(userId: ID!): [Review!]!

        # Get reviews by product ID
        reviewsByProduct(productId: ID!): [Review!]!
    }
    

    input CreateReviewInput {
        product: ID!
        user: ID!
        rating: Int!
        reviewText: String
        isVerified: Boolean
    }
    `;
exports.default = reviewSchema;
