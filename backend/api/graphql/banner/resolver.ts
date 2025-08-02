import BannerModel from "../../models/banner.model";

const resolvers = {
  Query: {
    // Get a banner by its ID
    getBannerById: async (_: any, { id }: { id: string }) => {
      return BannerModel.findById(id)
        .populate("category")
        .populate("brand")
        .populate("product")
    },

    // Get all banners, optionally sorted by priority
    getAllBanners: async (_: any, { sortByPriority }: any) => {
      let query = BannerModel.find()
        .populate("category")
        .populate("brand")
        .populate("product").sort('-createdAt');

      if (sortByPriority) {
        query = query.sort({ priority: -1 });
      }

      return await query.exec();
    },

    // Get banners by product ID
    getBannersByProductId: async (
      _: any,
      { productId, sortByPriority }: any,
    ) => {
      let query = BannerModel.find({ product: productId })
        .populate("category")
        .populate("brand")
        .populate("product");
      if (sortByPriority) {
        query = query.sort({ priority: -1 });
      }
      return await query.exec();
    },

    // Get banners by category ID
    getBannersByCategoryId: async (
      _: any,
      { categoryId, sortByPriority }: any,
    ) => {
      let query = BannerModel.find({ category: categoryId })
        .populate("category")
        .populate("brand")
        .populate("product");
      if (sortByPriority) {
        query = query.sort({ priority: -1 });
      }
      return await query.exec();
    },

    // Get banners by subcategory ID
    getBannersBySubCategoryId: async (
      _: any,
      { subCategoryId, sortByPriority }: any,
    ) => {
      let query = BannerModel.find({ subCategory: subCategoryId })
        .populate("category")
        .populate("brand")
        .populate("product");
      if (sortByPriority) {
        query = query.sort({ priority: -1 });
      }
      return await query.exec();
    },
  },
};

export default resolvers;
