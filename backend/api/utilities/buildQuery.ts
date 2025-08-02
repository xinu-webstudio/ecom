import { FilterQuery } from "mongoose";
import { IUser } from "../models/user.model";

export const buildQuery = (query: any) => {
  const {
    page = 1,
    limit = 10,
    role,
    isActive,
    search,
    startDate,
    endDate,
    ...rest
  } = query;

  const filter: FilterQuery<IUser> = {};

  // Add role filter
  if (role) filter.role = role;

  // Add active status filter
  if (isActive !== undefined) filter.isActive = isActive;

  // Add date range filter
  if (startDate && endDate) {
    filter.createdAt = {
      $gte: new Date(startDate),
      $lte: new Date(endDate),
    };
  }

  // Add search functionality
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }

  // Add any additional filters
  Object.keys(rest).forEach((key) => {
    filter[key] = rest[key];
  });

  return {
    filter,
    options: {
      skip: (Number(page) - 1) * Number(limit),
      limit: Number(limit),
    },
  };
};
