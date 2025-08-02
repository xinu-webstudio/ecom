import jwt from "jsonwebtoken";
import { Response } from "express";
import { IUser } from "../models/user.model";
import constants from "../constants";

export const generateToken = (res: Response, user: IUser) => {
  return jwt.sign(
    { userId: user._id, role: user.role, name: user.name, email: user.email },
    constants.JWT_SECRET,
    {
      expiresIn: "30d",
    }
  );
};
