import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { IUser } from "../models/user.model";
import { formatResponse } from "../utilities/formatRes";
import constants from "../constants";

declare global {
  namespace Express {
    interface Request {
      id: string;
      user: Partial<IUser>;
      trackUploadedFile: any;
    }
  }
}

export const isAuthenticated = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    // const token = req.cookies.token;
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    const decode = jwt.verify(token, constants.JWT_SECRET) as any;

    if (!decode) {
      return res.status(401).json({
        success: false,
        message: "Invalid token",
      });
    }
    req.id = decode.userId;
    req.user = decode;
    next();
  } catch (error) {
    // If JWT verification fails, return 401 instead of 500
    if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError || error instanceof jwt.NotBeforeError) {
      return res.status(401).json({
        success: false,
        message: "Invalid token",
      });
    }
    formatResponse(res, 500, false, "Internal server error", error);
    return;
  }
};
export const isAdmin = async (
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> => {
  try {
    if (
        req.user.role !== constants.USERROLE.SUPERADMIN &&
        req.user.role !== constants.USERROLE.ADMIN
    ) {
      formatResponse(res, 403, false, "Unauthorized access");
      return;
    }

    next();
  } catch (error) {
    formatResponse(res, 500, false, "Internal server error", error);
  }
};
export const isSuperAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (req.user.role !== constants.USERROLE.SUPERADMIN) {
      formatResponse(res, 403, false, "Unauthorized access");
      return;
    }
    next();
  } catch (error) {
    formatResponse(res, 500, false, "Internal server error", error);
    return;
  }
};
export const isVendor = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (req.user.role !== constants.USERROLE.VENDOR) {
      formatResponse(res, 403, false, "Unauthorized access");
      return;
    }
    next();
  } catch (error) {
    formatResponse(res, 500, false, "Internal server error", error);
    return;
  }
};
