import { User } from "../../models/user.model";
import constants from "../../constants";

interface PaginationArgs {
  limit?: number;
  offset?: number;
  page: number;
  role?: string;
  isActive?: boolean;
  isVerified?: boolean;
}
const userResolvers = {
  Query: {
    getAllUsers: async (_: any, { limit = 10, page = 10 }: PaginationArgs) => {
      try {
        // Get total count for pagination info
        const totalCount = await User.countDocuments();

        // Fetch paginated users
        const users = await User.find()
          .select("-password")
          .populate({ path: "orders", populate: "orderedProducts.product" })
          .populate({ path: "reviews", populate: "product user" })
          .populate("referredBy")
          .populate("referredUsers")
          .populate("usedCoupons")
          .populate("collectedCoupons")
          .sort({ createdAt: -1 })
          .limit(limit + 1)
          .lean()
          .exec();
        const totalPages = Math.ceil(totalCount / limit);
        // Check if there are more results
        const hasMore = users.length > limit;
        const paginatedUsers = users.slice(0, limit);

        return {
          users: paginatedUsers,
          totalCount,
          hasMore,
          currentPage: page,
          totalPages,
        };
      } catch (error) {
        console.log(error);
        throw new Error("Failed to fetch users");
      }
    },
    getUsersByRole: async (
      _: any,
      { pagination }: { pagination: PaginationArgs },
    ) => {
      const { role, isActive, isVerified, limit = 10, page = 10 } = pagination;
      let query = {};
      if (!role) {
        throw new Error("Role is required");
      }
      query = { role: role };

      if (isActive != undefined) {
        query = { ...query, isActive: isActive };
      }
      if (isVerified != undefined) {
        query = { ...query, isVerified: isVerified };
      }
      console.log(query);
      const offset = (page - 1) * limit;

      if (
        role === constants.USERROLE.ADMIN ||
        role === constants.USERROLE.SUPERADMIN
      ) {
        throw new Error("User is not authorized");
      }

      try {
        // Get total count for pagination info
        const totalCount = await User.countDocuments(query);
        const totalPages = Math.ceil(totalCount / limit);
        // Fetch paginated users by role
        const users = await User.find(query)
          .select("-password")
          .populate({ path: "orders", populate: "orderedProducts.product" })
          .populate({ path: "reviews", populate: "product user" })
          .populate("referredBy")
          .populate("referredUsers")
          .populate("usedCoupons")
          .populate("collectedCoupons")
          .skip(offset)
          .limit(limit + 1)
          .lean()
          .exec();

        // Check if there are more results
        const hasMore = users.length > limit;
        const paginatedUsers = users.slice(0, limit); // Remove the extra item

        return {
          users: paginatedUsers,
          totalCount,
          hasMore,
          currentPage: page,
          totalPages,
        };
      } catch (error) {
        console.error("Error fetching users by role:", error);
        throw new Error("Failed to fetch users by role");
      }
    },

    getDriverByStatus: async (
      _: any,
      { pagination }: { pagination: PaginationArgs },
    ) => {
      const { isVerified, limit = 10, page = 10, role } = pagination;

      let query = {};

      query = { isVerified: isVerified, role: role };
      const offset = (page - 1) * limit;

      try {
        // Get total count for pagination info
        const totalCount = await User.countDocuments({ isVerified });
        const totalPages = Math.ceil(totalCount / limit);
        // Fetch paginated users by role
        const users = await User.find(query)
          .populate({ path: "orders", populate: "orderedProducts.product" })
          .populate({ path: "reviews", populate: "product user" })
          .populate("referredBy")
          .populate("referredUsers")
          .populate("usedCoupons")
          .populate("collectedCoupons")
          .select("-password")
          .skip(offset)
          .limit(limit + 1)
          .lean()
          .exec();

        // Check if there are more results
        const hasMore = users.length > limit;
        const paginatedUsers = users.slice(0, limit); // Remove the extra item

        return {
          users: paginatedUsers,
          totalCount,
          hasMore,
          currentPage: page,
          totalPages,
        };
      } catch (error) {
        console.error("Error fetching users by role:", error);
        throw new Error("Failed to fetch users by role");
      }
    },

    getReferredUsers: async (
      _: any,
      { pagination }: { pagination: PaginationArgs },
    ) => {
      const { limit = 10, page = 1 } = pagination;
      const offset = (page - 1) * limit;

      try {
        // Query users who have referredUsers
        const users = await User.find(
          { referredUsers: { $exists: true, $ne: [] } }, // Correct filter condition
        )
          .select("-password") // Exclude password field
          .skip(offset)
          .limit(limit)
          .lean()
          .exec();

        if (!users.length) {
          throw new Error("No referred users found");
        }

        const total = await User.countDocuments({
          referredUsers: { $exists: true, $ne: [] },
        });
        const hasMore = users?.length > limit;

        return {
          users,
          totalCount: total,
          hasMore, // Corrected hasMore logic
          currentPage: page,
          totalPages: Math.ceil(total / limit),
        };
      } catch (error) {
        throw new Error("Failed to fetch users: ");
      }
    },

    getUser: async (_: any, { id }: { id: string }) => {
      try {
        const user = await User.findById(id)
          .select("-password")
          .populate({ path: "orders", populate: "orderedProducts.product" })
          .populate("referredBy")
          .populate("referredUsers")
          .populate({ path: "reviews", populate: "product user" })
          .populate("usedCoupons")
          .populate("collectedCoupons")
          .lean()
          .exec();
        if (!user) {
          new Error("User not found");
          return;
        }

        return {
          ...user,
        };
      } catch (error) {
        console.error("Error fetching user:", error);
        throw new Error("Failed to fetch user");
      }
    },
  },
};

export default userResolvers;
