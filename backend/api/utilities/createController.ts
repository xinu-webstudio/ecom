import mongoose from "mongoose";
import { Request, Response } from "express";
import { formatResponse } from "./formatRes";
import { deleteFile } from "./fileHandler";

const createCRUDController = (
  Model: mongoose.Model<any>,
  populateQuery?: Array<string>
) => ({
  //* Create new item
  create: async (req: Request, res: Response) => {
    try {
      const data = req.body;
      if (Array.isArray(data)) {
        const savedItems = await Model.insertMany(data);
        return formatResponse(
          res,
          200,
          true,
          `${Model.modelName}s created successfully`,
          savedItems
        );
      } else {
        if (data.name) {
          const existingItem = await Model.findOne({ name: data.name });
          if (existingItem) {
            formatResponse(
              res,
              400,
              false,
              `${existingItem.name} already exist.`
            );
            return;
          }
        }

        const newItem = new Model(data);
        const savedItem = await newItem.save();
        return formatResponse(
          res,
          200,
          true,
          `${Model.modelName} created successfully`,
          savedItem
        );
      }
    } catch (error: any) {
      // Handle duplicate key errors
      if (error.code === 11000) {
        return formatResponse(res, 400, false, error);
      }
      console.log(error);
      return formatResponse(res, 500, false, "Error creating item(s)", error);
    }
  },

  update: async (req: Request, res: Response) => {
    try {
      const data = req.body;
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return formatResponse(res, 400, false, "Invalid ID format.");
      }

      const id = new mongoose.Types.ObjectId(req.params.id);

      // First find the existing item without modifying it
      const existingItem = await Model.findById(id);
      if (!existingItem) {
        return formatResponse(res, 404, false, `${Model.modelName} not found`);
      }

      // Handle image if present
      if (data.transactionDetails?.image) {
        data.transactionDetails.image = data.transactionDetails.image[0];
      }

      // Instead of merge, use a more controlled update approach
      const updateData: any = {};

      // Handle regular fields
      for (const [key, value] of Object.entries(data)) {
        if (key !== "subCategories" && key !== "timeline") {
          updateData[key] = value;
        }
      }

      // Handle timeline separately to prevent string conversion
      if (data.timeline) {
        updateData.timeline = {
          ...existingItem.timeline.toObject(), // Convert Mongoose doc to plain object
          ...data.timeline,
        };
      }

      // Handle subCategories
      if (data.subCategories && Array.isArray(data.subCategories)) {
        const subCategories = [...existingItem.subCategories];

        for (const subCategory of data.subCategories) {
          const index = subCategories.findIndex(
            (sc: any) => sc._id.toString() === subCategory._id
          );

          if (index >= 0) {
            // Update existing subcategory
            subCategories[index] = {
              ...subCategories[index].toObject(),
              ...subCategory,
            };
          } else {
            // Add new subcategory
            subCategories.push(subCategory);
          }
        }

        updateData.subCategories = subCategories;
      }

      // Perform the update
      const updatedItem = await Model.findByIdAndUpdate(
        id,
        { $set: updateData },
        {
          new: true,
          runValidators: true,
          context: "query",
        }
      ).populate(populateQuery || []);

      return formatResponse(
        res,
        200,
        true,
        `${Model.modelName} updated successfully`,
        updatedItem
      );
    } catch (error: any) {
      if (error.code === 11000) {
        return formatResponse(
          res,
          400,
          false,
          `${Model.modelName} already exists.`
        );
      }
      console.log(error);
      return formatResponse(res, 500, false, "Error updating item", error);
    }
  },

  delete: async (req: Request, res: Response) => {
    try {
      const deletedItem = await Model.findOneAndDelete({ _id: req.params.id });
      if (!deletedItem) {
        return formatResponse(res, 404, false, `${Model.modelName} not found`);
      }
      // Delete associated files
      const data = deletedItem.toObject();
      for (const [, value] of Object.entries(data)) {
        if (Array.isArray(value)) {
          const urls = value.filter(
            (v) => typeof v === "string" && v.startsWith("/documents/")
          );
          await Promise.all(urls.map((url) => deleteFile(url)));
        } else if (
          typeof value === "string" &&
          value.startsWith("/documents/")
        ) {
          await deleteFile(value);
        }
      }

      return formatResponse(
        res,
        200,
        true,
        `${Model.modelName} deleted successfully`
      );
    } catch (error) {
      console.log(error);
      return formatResponse(res, 500, false, "Error deleting item", error);
    }
  },

  // //* Get all items
  // getAll: async (req: Request, res: Response) => {
  //   logger.info("Fetching all items");
  //   try {
  //     const items = await Model.find().populate(populateQuery || []);

  //     return formatResponse(
  //       res,
  //       200,
  //       true,
  //       `${Model.modelName} retrieved successfully`,
  //       items
  //     );
  //   } catch (error) {
  //     logger.error(error);
  //     return formatResponse(
  //       res,
  //       500,
  //       false,
  //       `Error fetching ${Model.modelName}`,
  //       error
  //     );
  //   }
  // },

  // //* Get item by ID
  // getById: async (req: Request, res: Response) => {
  //   try {
  //     // Validate if ID is a valid ObjectId
  //     if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
  //       return formatResponse(
  //         res,
  //         400,
  //         false,
  //         `Invalid ${Model.modelName} ID format`
  //       );
  //     }

  //     const item = await Model.findById(req.params.id).populate(
  //       populateQuery || []
  //     );

  //     if (!item) {
  //       return formatResponse(res, 404, false, `${Model.modelName} not found`);
  //     }

  //     return formatResponse(
  //       res,
  //       200,
  //       true,
  //       `${Model.modelName} retrieved successfully`,
  //       item
  //     );
  //   } catch (error) {
  //     logger.error(error);
  //     return formatResponse(
  //       res,
  //       500,
  //       false,
  //       `Error fetching ${Model.modelName}`,
  //       error
  //     );
  //   }
  // },
});

export default createCRUDController;
