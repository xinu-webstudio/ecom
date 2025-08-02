import { IProduct, Product } from "../../models/product.model";
import mongoose from "mongoose";
import { Order } from "../../models/order.model";

interface PaginationInput {
  page?: number;
  limit?: number;
}

interface ProductPaginationResult {
  products: IProduct[];
  totalCount: number;
  hasMore: boolean;
  currentPage: number;
  totalPages: number;
}

const resolvers = {
  Query: {
    getAllProducts: async (
      _: any,
      { pagination }: { pagination?: PaginationInput },
    ): Promise<ProductPaginationResult> => {
      try {
        const page = pagination?.page || 1;
        const limit = pagination?.limit || 10;
        const offset = (page - 1) * limit;

        // Get total count for pagination info
        const totalCount = await Product.countDocuments();
        const totalPages = Math.ceil(totalCount / limit);

        // Fetch paginated products
        const products = await Product.find()
          .populate("brand")
          .populate({
            path: "category",
            select:
              "name description isActive categoryCode subCategories images",
          })
          .populate({ path: "reviews", populate: "user" })
          .skip(offset)
          .sort("-createdAt")
          .limit(limit + 1);
        if (!products) {
          throw new Error("No products found");
        }

        // Check if there are more results
        const hasMore = products.length > limit;
        const paginatedProducts = products.slice(0, limit); // Remove the extra item

        // Process each product to validate subcategory

        return {
          products: paginatedProducts,
          totalCount,
          hasMore,
          currentPage: page,
          totalPages,
        };
      } catch (error) {
        console.error("Error fetching products:", error);
        throw new Error("Failed to fetch products");
      }
    },

    getProduct: async (_: any, { id }: { id: string }) => {
      try {
        // Fetch the product by ID with populated fields
        const product = await Product.findById(id)
          .populate({
            path: "category",
            select:
              "name description isActive categoryCode subCategories images",
          })
          .populate({ path: "reviews", populate: "user" })

          .populate("brand")
          .exec();

        if (!product) {
          throw new Error("Product not found");
        }

        // Validate subcategory exists in the populated category
        const productObj: any = product.toObject();
        // if (
        //   productObj.category &&
        //   Array.isArray(productObj.category.subCategories)
        // ) {
        //   const matchingSubCategory = productObj.category.subCategories.find(
        //     (sub: any) =>
        //       sub._id.toString() === productObj.subCategory.toString(),
        //   );
        //
        //   if (!matchingSubCategory) {
        //     console.warn(`Invalid subcategory for product ${productObj._id}`);
        //     productObj.subCategory = null;
        //   }
        // }

        // Format the product data to match the GraphQL schema
        return {
          ...productObj,
          createdAt: product.createdAt.toISOString(),
          updatedAt: product.updatedAt.toISOString(),
        };
      } catch (error) {
        console.error("Error fetching product:", error);
        throw new Error("Failed to fetch product");
      }
    },
    getProductsByCategory: async (_: any, { input }: { input: any }) => {
      const {
        categoryId,
        subCategory,
        brand,
        page = 1,
        limit = 10,
        sortBy = "-createdAt",
        sortOrder = -1,
        priceRange,
        attributes,
        tags,
      } = input;

      const query: any = {};

      // Build query conditions
      if (categoryId && mongoose.isValidObjectId(categoryId)) {
        query.category = new mongoose.Types.ObjectId(categoryId);
      }

      if (brand && mongoose.isValidObjectId(brand)) {
        query.brand = new mongoose.Types.ObjectId(brand);
      }

      if (subCategory && mongoose.isValidObjectId(subCategory)) {
        query["subCategory._id"] = new mongoose.Types.ObjectId(subCategory);
      }

      // Price range filter
      if (priceRange) {
        query.sellingPrice = {
          $gte: priceRange.min || 0,
          $lte: priceRange.max || Number.MAX_SAFE_INTEGER,
        };
      }

      // Attributes filter
      if (attributes?.length) {
        query.attributes = {
          $elemMatch: {
            $or: attributes.map((attr: any) => ({
              name: attr.name,
              value: attr.value,
            })),
          },
        };
      }

      // Tags filter
      if (tags?.length) {
        query.tags = { $in: tags };
      }

      // Pagination calculations
      const skip = (page - 1) * limit;

      try {
        // Fetch total count first
        const total = await Product.countDocuments(query);

        // Fetch products with full population
        const products = await Product.find(query)
          .populate({
            path: "category",
            select: "name", // Only select necessary fields
          })
          .populate({
            path: "reviews",
            populate: {
              path: "user",
              select: "name", // Only select necessary fields
            },
          })
          .sort({ [sortBy]: sortOrder, _id: -1 })
          .skip(skip)
          .limit(limit);

        // Calculate pagination metadata
        const totalPages = Math.ceil(total / limit);
        const hasMore = page < totalPages;

        return {
          products,
          totalCount: total,
          hasMore,
          currentPage: page,
          totalPages,
        };
      } catch (error) {
        console.error("Error fetching products:", error);
        throw new Error("Failed to fetch products");
      }
    },
    getCategorizedProductsByBadges: async (
      _: any,
      { badges = [], limit = 5 },
    ) => {
      try {
        // Default badges if none provided
        const badgesToUse =
          badges.length > 0
            ? badges
            : ["Featured", "Best Sellers", "New Arrivals", "Hot Deals"];

        // Get products for each badge type
        const badgeCategories = await Promise.all(
          badgesToUse.map(async (badge) => {
            const products = await Product.find({
              badges: [badge],
              isActive: true,
            })
              .populate("category")
              .populate("brand")
              .sort({ featuredPriority: -1, createdAt: -1 })
              .limit(limit);

            return {
              badge,
              products,
            };
          }),
        );

        return badgeCategories;
      } catch (error) {
        console.error("Error fetching categorized products by badges:", error);
        throw new Error("Failed to fetch categorized products");
      }
    },
    getTopProducts: async (_: any, { input }: { input: any }) => {
      const topProducts = await Order.aggregate([
        { $unwind: "$orderedProducts" },
        {
          $group: {
            _id: "$orderedProducts.product",
            totalQuantity: { $sum: "$orderedProducts.quantity" },
            totalOrders: { $sum: 1 },
          },
        },
        { $sort: { totalQuantity: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: "products",
            localField: "_id",
            foreignField: "_id",
            as: "productDetails",
          },
        },
        { $unwind: "$productDetails" },
        {
          $project: {
            totalQuantity: 1,
            totalOrders: 1,
            productDetails: 1,
          },
        },
      ]);

      return topProducts;
    },
  },
};

export default resolvers;
