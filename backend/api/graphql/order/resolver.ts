import constants from "../../constants";
import { Order } from "../../models/order.model";
import { format } from "date-fns";

interface PaginationArgs {
  limit?: number;
  offset?: number;
  page?: number;
  orderStatus?: string;
  paymentMethod?: string;
  deliveryStatus?: string;
  paymentStatus?: string;
}

const orderResolvers = {
  OrderTimeline: {
    orderCreated: (parent: any) => {
      if (!parent.orderCreated) {
        return null;
      }

      // If it's already a formatted string (not ISO), return as is
      if (
        typeof parent.orderCreated === "string" &&
        parent.orderCreated.match(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/)
      ) {
        return parent.orderCreated;
      }

      // If it's a Date object, format it in UTC
      if (parent.orderCreated instanceof Date) {
        return format(parent.orderCreated, "yyyy-MM-dd HH:mm:ss");
      }

      // Try to parse as date if it's a string or something else
      try {
        const date = new Date(parent.orderCreated);
        if (!isNaN(date.getTime())) {
          return format(date, "yyyy-MM-dd HH:mm:ss");
        }
      } catch (error) {
        console.warn(
          "Failed to format orderCreated date:",
          parent.orderCreated
        );
      }

      return parent.orderCreated;
    },
  },
  OrderProducts: {
    attributes: (parent: any) => {
      if (!parent.attributes) {
        return null;
      }

      // Handle the case where attributes might be stored in different formats
      const attrs = parent.attributes;

      // If it's already in the correct format, return as is
      if (attrs.name && attrs.value && attrs.quantity !== undefined) {
        return {
          name: Array.isArray(attrs.name) ? attrs.name[0] : attrs.name,
          value: Array.isArray(attrs.value) ? attrs.value[0] : attrs.value,
          quantity: Array.isArray(attrs.quantity)
            ? attrs.quantity[0]
            : attrs.quantity,
          price: Array.isArray(attrs.price) ? attrs.price[0] : attrs.price,
        };
      }

      // If it's an array (old format), convert to single object
      if (Array.isArray(attrs) && attrs.length > 0) {
        const firstAttr = attrs[0];
        return {
          name: Array.isArray(firstAttr.name)
            ? firstAttr.name[0]
            : firstAttr.name,
          value: Array.isArray(firstAttr.value)
            ? firstAttr.value[0]
            : firstAttr.value,
          quantity: Array.isArray(firstAttr.quantity)
            ? firstAttr.quantity[0]
            : firstAttr.quantity,
          price: Array.isArray(firstAttr.price)
            ? firstAttr.price[0]
            : firstAttr.price,
        };
      }

      // If it's an object with key-value pairs (complex object format)
      if (typeof attrs === "object" && !Array.isArray(attrs)) {
        const keys = Object.keys(attrs);
        if (keys.length > 0) {
          const firstKey = keys[0];
          const firstValue = attrs[firstKey];

          if (
            firstValue &&
            typeof firstValue === "object" &&
            firstValue.value
          ) {
            const attributeName = firstKey.includes("_")
              ? firstKey.split("_")[0]
              : firstKey;
            return {
              name: Array.isArray(attributeName)
                ? attributeName[0]
                : attributeName,
              value: Array.isArray(firstValue.value)
                ? firstValue.value[0]
                : firstValue.value,
              quantity: Array.isArray(firstValue.quantity)
                ? firstValue.quantity[0]
                : firstValue.quantity,
              price: Array.isArray(firstValue.price)
                ? firstValue.price[0]
                : firstValue.price,
            };
          }
        }
      }

      return null;
    },
  },
  Query: {
    getOrder: async (_: any, { id }: { id: string }) => {
      try {
        const order = await Order.findById(id)
          .populate("customer")
          .populate("orderedProducts.product")
          .populate("deliveryPerson")
          .populate("billDetails.coupon")
          .lean()
          .exec();
        if (!order) new Error("Order not found");
        return order;
      } catch (error: any) {
        console.log(error);
        throw new Error("Failed to fetch order " + error);
      }
    },

    getAllOrders: async (
      _: any,
      { pagination }: { pagination: PaginationArgs }
    ) => {
      const {
        orderStatus,
        deliveryStatus,
        paymentStatus,
        page = 1,
        limit = 10,
      } = pagination || {};
      try {
        const offset = (page - 1) * limit;
        // Construct query dynamically based on provided filters
        let query: any = {};
        if (orderStatus) query.orderStatus = orderStatus;

        if (deliveryStatus) query.deliveryStatus = deliveryStatus;
        if (paymentStatus) query.paymentStatus = paymentStatus;

        // Fetch total count based on applied filters
        const totalCount = await Order.countDocuments(query);

        // Fetch paginated orders based on the query
        const orders = (await Order.find(query)
          .skip(offset)
          .limit(limit)
          .sort("-createdAt")
          .populate("customer")
          .populate({
            path: "orderedProducts.product",
            model: constants.DB.PRODUCT,
          })
          .populate("billDetails.coupon")
          .populate("deliveryPerson")) as any;
        return {
          orders,
          totalCount,
          hasMore: orders.length === limit, // if length == limit, there might be more
          currentPage: page,
          totalPages: Math.ceil(totalCount / limit),
        };
      } catch (error: any) {
        console.log(error);
        throw new Error("Failed to fetch orders: " + error);
      }
    },

    fetchOrdersByPaymentMethod: async (
      _: any,
      { pagination }: { pagination: PaginationArgs }
    ) => {
      const { page = 1, limit = 10, paymentMethod } = pagination;

      try {
        const offset = (page - 1) * limit;

        let query: any = {};
        if (paymentMethod) {
          query = query = {
            "transactionDetails.paymentMethod": {
              $regex: new RegExp(`^${paymentMethod}$`, "i"),
            },
          }; // ✅ Corrected Query
        }

        // Get total count of matching orders
        const totalOrders = await Order.countDocuments(query);

        // Fetch paginated orders
        const orders = await Order.find(query)
          .skip(offset)
          .limit(limit)
          .sort("-createdAt")
          .populate("customer")
          .populate({
            path: "orderedProducts.product",
            model: constants.DB.PRODUCT,
          })
          .populate("billDetails.coupon")
          .populate("deliveryPerson")
          .lean();

        return {
          orders,
          totalCount: totalOrders,
          hasMore: offset + orders.length < totalOrders,
          currentPage: page,
          totalPages: Math.ceil(totalOrders / limit),
        };
      } catch (error) {
        throw new Error("Failed to fetch orders: ");
      }
    },
  },
};

export default orderResolvers;
