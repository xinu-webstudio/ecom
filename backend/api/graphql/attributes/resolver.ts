import {
  BrandModel,
  DiscountBrandModel,
  DiscountCategoryModel,
  DiscountIndividualModel,
  VoucherModel,
} from "../../models/attribute.model";

const resolvers = {
  Query: {
    getBrands: async () => {
      return BrandModel.find().populate("category");
    },
    getBrand: async (_: any, { id }: any) => {
      return BrandModel.findById(id).populate("category");
    },
    getVouchers: async () => {
      return VoucherModel.find();
    },
    getVoucher: async (_: any, { id }: any) => {
      return VoucherModel.findById(id);
    },
    getDiscountBrands: async () => {
      return DiscountBrandModel.find().populate("product brand");
    },
    getDiscountCategories: async () => {
      // First populate the category
      const discountCategories = await DiscountCategoryModel.find().populate("category") as any;

      // Then manually process each document to populate the subcategory data
      for (const discountCategory of discountCategories) {
        if (discountCategory.category && discountCategory.category.subCategories) {
          discountCategory.subCategory = discountCategory.category.subCategories.find(
            (sub: any) => sub._id.toString() === discountCategory.subCategory.toString()
          );
        }
      }

      return discountCategories;
    },
    getDiscountIndividuals: async () => {
      return DiscountIndividualModel.find().populate("product");
    },
  },
};
export default resolvers;
