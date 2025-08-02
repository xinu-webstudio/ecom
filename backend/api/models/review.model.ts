import mongoose, { Document, Schema } from "mongoose";
import constants from "../constants";
import { User } from "./user.model";
import { Product } from "./product.model";
export interface IReview {
  product: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  rating: number;
  reviewText?: string;
  isVerified: boolean;
}

export interface IReviewDocument extends IReview, Document {
  createdAt: Date;
  updatedAt: Date;
}

export const reviewSchema = new Schema<IReviewDocument>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: constants.DB.PRODUCT,
      required: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: constants.DB.USER,
      required: true,
      index: true,
    },
    rating: {
      type: Number,
      required: true,
      min: [1, "Rating must be at least 1"],
      max: [5, "Rating cannot be more than 5"],
    },
    reviewText: {
      type: String,
      trim: true,
      maxlength: [500, "Review text cannot be longer than 500 characters"],
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

// Validate product and user existence before saving
reviewSchema.pre("save", async function (next) {
  if (this.isNew) {
    try {
      const [Product, User] = await Promise.all([
        mongoose.model(constants.DB.PRODUCT).findById(this.product),
        mongoose.model(constants.DB.USER).findById(this.user),
      ]);

      if (!Product) {
        throw new Error("Referenced product not found");
      }
      if (!User) {
        throw new Error("Referenced user not found");
      }
    } catch (error: any) {
      return next(error);
    }
  }
  next();
});

// Update product's average rating after review is saved
reviewSchema.post("save", async function (doc) {
  try {
    const [product, user] = await Promise.all([
      Product.findById(this.product),
      User.findById(this.user),
    ]);
    if (user) {
      if (!user.reviews) user.reviews = [];
      user.reviews.push(this._id as any);
      await user.save();
    }
    const stats = await this.model(constants.DB.REVIEW).aggregate([
      { $match: { product: this.product } },
      {
        $group: {
          _id: "$product",
          averageRating: { $avg: "$rating" },
          numberOfReviews: { $sum: 1 },
        },
      },
    ]);

    if (stats.length > 0 && product) {
      product.averageRating = Math.round(stats[0].averageRating * 10) / 10;
      product.numberOfReviews = stats[0].numberOfReviews;
      if (!product.reviews) {
        product.reviews = [];
      }
      product.reviews.push(doc._id as any);
      await product.save();
    }
  } catch (error) {
    console.error("Error updating product rating:", error);
  }
});

export const Review = mongoose.model<IReviewDocument>(
  constants.DB.REVIEW,
  reviewSchema,
);
