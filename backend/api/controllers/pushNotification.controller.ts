import { formatResponse } from "../utilities/formatRes";
import { Response } from "express";
import { INotification } from "../types/pushNotification.types";
import admin from "../../config/firebaseAdmin";
import { PushNotification } from "../models/pushNotification.model";
import { logger } from "../../utils/logger";
import {User} from "../models/user.model";
const pushNotificationController = {
  create: async (req: any, res: Response) => {
    try {
      const data = req.body as INotification;
      const { ...pushNotificationData } = data;
      if (!pushNotificationData.token) {
        formatResponse(res, 404, false, "FCM Token not found");
      }
      const message = {
        token: pushNotificationData.token,
        notification: {
          title: pushNotificationData.title,
          body: JSON.stringify(pushNotificationData.body),
        },
        data: {
          type: pushNotificationData.type,
        },
      };
      try {
        await admin.messaging().send(message);
        
        const pushNot = await PushNotification.create({
          ...pushNotificationData,
          createdBy: req.user?.id,
        });
        return formatResponse(res, 201, true, "Successfully Created", pushNot);
      } catch (error) {
        
      }

    } catch (error) {
      logger.error("Push Notification creation error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to create Push Notification",
        error,
      );
    }
  },
  getAll: async (req: any, res: Response) => {
    try {
      const { limit = "20", page = "1", user, ...rest } = req.query;
      const limittt = Math.max(parseInt(limit, 10), 1);
      const currentPage = Math.max(parseInt(page, 10), 1);
      const skip = (currentPage - 1) * limittt;
      const query: any = {};
      if (user && user !== undefined) {
        query.user = user;
      }
      Object.keys(rest).forEach((key) => {
        query[key] = rest[key];
      });
      const totalData = await PushNotification.countDocuments(query);
      const pushNotification = await PushNotification.find(query)
        .sort("-createdAt")
        .skip(skip)
        .limit(limittt);
      const response = {
        notification: pushNotification,
        pagination: {
          total: totalData,
          page: currentPage,
          limit: limittt || totalData,
          pages: limittt ? Math.ceil(totalData / limittt) : 1,
          user,
        },
      };
      return formatResponse(
        res,
        200,
        true,
        "Push Notification fetched",
        response,
      );
    } catch (error) {
      logger.error("Push Notification fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Push Notification",
        error,
      );
    }
  },
  getById: async (req: any, res: Response) => {
    try {
      const pushNot = await PushNotification.findById(req.params.id);
      if (!pushNot)
        return formatResponse(res, 404, false, "Push Notification not found");
      return formatResponse(
        res,
        200,
        true,
        "Push Notification fetched",
        pushNot,
      );
    } catch (error) {
      logger.error("Push Notification fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Push Notification",
        error,
      );
    }
  },
  update: async (req: any, res: Response) => {
    try {
      const { ...updateData } = req.body;
      const oldData = await PushNotification.findById(req.params.id);
      if (!oldData) {
        formatResponse(res, 404, false, "Push Notification not found");
        return;
      }
      const pusNotification = await PushNotification.findByIdAndUpdate(
        req.params.id,
        updateData,
        {
          new: true,
        },
      );
      // .populate("user", "name email");
      if (!pusNotification)
        return formatResponse(res, 404, false, "Push Notification not found");
      return formatResponse(
        res,
        200,
        true,
        "Push Notification updated",
        pusNotification,
      );
    } catch (error) {
      logger.error("Push Notification update error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to update Push Notification",
        error,
      );
    }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || "[]");
      const submissionPromises = multiId.map(async (id) => {
        const res = await PushNotification.findById(id);
        if (!res) {
          console.warn(`ID ${id} not found.`);
          return null;
        }
        return res.deleteOne();
      });
      const results = await Promise.all(submissionPromises);
      return formatResponse(
        res,
        200,
        true,
        `You have Deleted ${results.filter(Boolean).length} data`,
      );
    } catch (error) {
      logger.error("Deletion error:", error);
      return formatResponse(res, 500, false, "Failed to delete");
    }
  },
};
const bulkNotification = async (req: any, res: Response): Promise<void> => {
  try {
    const data = req.body as INotification;
    const { user, ...pushNotificationData } = data;
    if (!user || !Array.isArray(user) || user.length === 0) {
      return formatResponse(
        res,
        400,
        false,
        "No users provided for notification",
      );
    }
    const notificationPromises = user.map(async (userItem) => {
      const { _id, FCMToken } = userItem;
      if (!FCMToken) {
        logger.warn(`User ${_id} does not have an FCMToken`);
        return;
      }
      const message = {
        token: FCMToken,
        notification: {
          title: pushNotificationData.title,
          body: pushNotificationData.body,
        },
        data: {
          type: pushNotificationData.type,
        },
      };
      await admin.messaging().send(message);
      const pushNot = await PushNotification.create({
        ...pushNotificationData,
        user: _id,
        token: FCMToken,
        createdBy: req.user?.id,
      });
      return pushNot;
    });
    const results = await Promise.all(notificationPromises);
    const successfulNotifications = results.filter(
      (result) => result !== undefined,
    );
    return formatResponse(
      res,
      200,
      true,
      `Notifications sent successfully to ${successfulNotifications.length} users`,
      successfulNotifications,
    );
  } catch (error) {
    logger.error("Bulk notification error:", error);
    return formatResponse(
      res,
      500,
      false,
      "Failed to send notifications",
      error,
    );
  }
};
const sendNotificationToAdmin = async (req: any, res: Response): Promise<void> => {
  try {
    const data = req.body as INotification;
    const { ...pushNotificationData } = data;

    // Fetch admin users (assuming you have a way to identify admin users)
    const adminUsers = await User.find({ role: 'admin' }); // Adjust this query based on your user model

    if (!adminUsers || adminUsers.length === 0) {
      return formatResponse(res, 404, false, "No admin users found");
    }

    const notificationPromises = adminUsers.map(async (adminUser) => {
      const { _id, FCMToken } = adminUser;

      if (!FCMToken) {
        logger.warn(`Admin user ${_id} does not have an FCMToken`);
        return;
      }
      pushNotificationData.body = JSON.stringify(pushNotificationData.body);
      const message = {
        token: FCMToken,
        notification: {
          title: pushNotificationData.title,
          body: pushNotificationData.body,
        },
        data: {
          type: pushNotificationData.type,
        },
      };

      await admin.messaging().send(message);

      const pushNot = await PushNotification.create({
        ...pushNotificationData,
        user: _id,
        token: FCMToken,
        createdBy: req.user?.id,
      });

      return pushNot;
    });

    const results = await Promise.all(notificationPromises);
    const successfulNotifications = results.filter((result) => result !== undefined);

    return formatResponse(
        res,
        200,
        true,
        `Notifications sent successfully to ${successfulNotifications.length} admin users`,
        successfulNotifications,
    );
  } catch (error) {
    logger.error("Admin notification error:", error);
    return formatResponse(
        res,
        500,
        false,
        "Failed to send notifications to admin",
        error,
    );
  }
};
export { pushNotificationController, bulkNotification,sendNotificationToAdmin };
