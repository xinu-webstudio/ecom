import { Document, model, Schema, Types } from "mongoose";
import constants from "../constants";
import { InventoryActionType, InventoryTracking } from "./inv-tracking.model";
import { IProduct, Product } from "./product.model";
import { IPurchase, PurchaseModel } from "./purchase.model";
import { ISupplierDocument, Supplier } from "./supplier.model";

export interface IReturnedProducts {
  product: Types.ObjectId | IProduct;
  quantity: number;
  price: number;
  refundAmount: number;
  attributes?: {
    name: string;
    price: number;
    refundAmount: number;
    quantity: number;
    value: string;
    expiryDate: String | null;
    reason: string;
  }[];
  expiryDate: String | null;
  reason: string;
}

export interface IPurchaseReturn extends Document {
  originalPurchase: Types.ObjectId | IPurchase;
  products: IReturnedProducts[];
  supplier: Types.ObjectId | ISupplierDocument;
  totalRefundAmount: number;
  returnDate: Date;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

const returnedAttributesSchema = new Schema({
  name: {
    type: String,
  },
  price: {
    type: Number,
  },
  refundAmount: {
    type: Number,
  },
  value: {
    type: String,
  },
  quantity: {
    type: Number,
  },
  expiryDate: {
    type: String,
  },
  reason: {
    type: String,
  },
});

const PurchaseReturnSchema = new Schema<IPurchaseReturn>(
  {
    originalPurchase: {
      type: Schema.Types.ObjectId,
      ref: constants.DB.PURCHASE,
      required: true,
    },
    products: [
      {
        product: {
          type: Schema.Types.ObjectId,
          ref: constants.DB.PRODUCT,
          required: true,
        },
        quantity: {
          type: Number,
        },
        price: {
          type: Number,
        },
        refundAmount: {
          type: Number,
        },
        attributes: [returnedAttributesSchema],
        expiryDate: {
          type: String,
        },
        reason: {
          type: String,
        },
      },
    ],
    supplier: {
      type: Schema.Types.ObjectId,
      ref: constants.DB.SUPPLIER,
      required: true,
    },
    totalRefundAmount: {
      type: Number,
      required: true,
    },
    returnDate: {
      type: Date,
      default: Date.now,
    },
    notes: {
      type: String,
    },
  },
  { timestamps: true }
);

// Helper function to validate purchase return against original purchase
async function validatePurchaseReturn(doc: IPurchaseReturn) {
  console.log("🔍 Validating purchase return:", doc._id);

  // Check if original purchase exists
  const originalPurchase = await PurchaseModel.findById(doc.originalPurchase);
  if (!originalPurchase) {
    throw new Error(`Original purchase not found: ${doc.originalPurchase}`);
  }

  console.log("✅ Original purchase found:", originalPurchase.billNo);

  // Get all existing returns for this purchase to calculate cumulative returns
  // Use the model directly from the schema to avoid circular reference
  const PurchaseReturnModel = model<IPurchaseReturn>(
    "PurchaseReturn",
    PurchaseReturnSchema
  );
  const existingReturns = await PurchaseReturnModel.find({
    originalPurchase: doc.originalPurchase,
    _id: { $ne: doc._id }, // Exclude current document if updating
  });

  // Calculate cumulative returned quantities per product
  const cumulativeReturns = new Map<string, number>();
  const cumulativeAttributeReturns = new Map<string, number>();

  for (const existingReturn of existingReturns) {
    for (const returnedProduct of existingReturn.products) {
      const productId = returnedProduct.product.toString();

      if (returnedProduct.attributes && returnedProduct.attributes.length > 0) {
        // Handle attribute-based returns
        for (const attr of returnedProduct.attributes) {
          const attrKey = `${productId}_${attr.name}_${attr.value}`;
          const currentReturned = cumulativeAttributeReturns.get(attrKey) || 0;
          cumulativeAttributeReturns.set(
            attrKey,
            currentReturned + (attr.quantity || 0)
          );
        }
      } else {
        // Handle general product returns
        const currentReturned = cumulativeReturns.get(productId) || 0;
        cumulativeReturns.set(
          productId,
          currentReturned + (returnedProduct.quantity || 0)
        );
      }
    }
  }

  // Validate each product in the current return
  for (const returnedItem of doc.products) {
    const productId = returnedItem.product.toString();

    // Find the product in the original purchase
    const originalProduct = originalPurchase.products.find(
      (p) => p.product.toString() === productId
    );

    if (!originalProduct) {
      throw new Error(
        `Product ${productId} not found in original purchase ${originalPurchase.billNo}`
      );
    }

    if (returnedItem.attributes && returnedItem.attributes.length > 0) {
      // Validate attribute-based returns
      for (const returnedAttr of returnedItem.attributes) {
        if (!returnedAttr.quantity || returnedAttr.quantity <= 0) {
          continue; // Skip zero quantities
        }

        // Find matching attribute in original purchase
        const originalAttr = originalProduct.attributes?.find((attr) => {
          const nameMatch =
            attr.name.toLowerCase() === returnedAttr.name.toLowerCase();

          // Handle value comparison more flexibly
          const valueMatch =
            attr.value === returnedAttr.value ||
            String(attr.value) === String(returnedAttr.value) ||
            // Handle empty string cases
            (returnedAttr.value === "" &&
              (attr.value === "" ||
                attr.value === null ||
                attr.value === undefined)) ||
            (attr.value === "" &&
              (returnedAttr.value === null ||
                returnedAttr.value === undefined)) ||
            // Handle cases where both values are undefined/null
            ((attr.value === null || attr.value === undefined) &&
              (returnedAttr.value === null ||
                returnedAttr.value === undefined)) ||
            // Handle case where original is undefined and returned is empty string
            ((attr.value === null || attr.value === undefined) &&
              returnedAttr.value === "");

          console.log("🔍 Attribute validation debug:", {
            originalName: attr.name,
            originalValue: attr.value,
            originalValueType: typeof attr.value,
            returnedName: returnedAttr.name,
            returnedValue: returnedAttr.value,
            returnedValueType: typeof returnedAttr.value,
            nameMatch,
            valueMatch,
            overallMatch: nameMatch && valueMatch,
          });

          return nameMatch && valueMatch;
        });

        if (!originalAttr) {
          throw new Error(
            `Attribute ${returnedAttr.name}:${returnedAttr.value} not found in original purchase for product ${productId}`
          );
        }

        const attrKey = `${productId}_${returnedAttr.name}_${returnedAttr.value}`;
        const previouslyReturned = cumulativeAttributeReturns.get(attrKey) || 0;
        const totalReturning = previouslyReturned + returnedAttr.quantity;

        if (totalReturning > (originalAttr.quantity || 0)) {
          throw new Error(
            `Cannot return ${returnedAttr.quantity} units of ${returnedAttr.name}:${returnedAttr.value}. ` +
              `Original purchase: ${originalAttr.quantity}, Previously returned: ${previouslyReturned}, ` +
              `Total would be: ${totalReturning}`
          );
        }

        console.log(
          `✅ Attribute validation passed: ${returnedAttr.name}:${returnedAttr.value} - ${returnedAttr.quantity} units`
        );
      }
    } else {
      // Validate general product returns
      if (returnedItem.quantity && returnedItem.quantity > 0) {
        const previouslyReturned = cumulativeReturns.get(productId) || 0;
        const totalReturning = previouslyReturned + returnedItem.quantity;

        if (totalReturning > (originalProduct.quantity || 0)) {
          throw new Error(
            `Cannot return ${returnedItem.quantity} units of product ${productId}. ` +
              `Original purchase: ${originalProduct.quantity}, Previously returned: ${previouslyReturned}, ` +
              `Total would be: ${totalReturning}`
          );
        }

        console.log(
          `✅ Product validation passed: ${productId} - ${returnedItem.quantity} units`
        );
      }
    }
  }

  console.log("✅ Purchase return validation completed successfully");
}

// Pre-save hook to validate purchase return before processing
PurchaseReturnSchema.pre("save", async function (this: IPurchaseReturn) {
  if (this.isNew) {
    console.log("🔍 Pre-save validation for new purchase return");
    await validatePurchaseReturn(this);
  }
});

// Pre-update hook to validate purchase return before updating
PurchaseReturnSchema.pre("findOneAndUpdate", async function () {
  const update = this.getUpdate() as any;
  if (update && (update.products || update.originalPurchase)) {
    console.log("🔍 Pre-update validation for purchase return");
    const doc = await this.model.findOne(this.getQuery());
    if (doc) {
      // Create a temporary document with updated values for validation
      const tempDoc = {
        ...doc.toObject(),
        ...update,
        _id: doc._id,
      } as IPurchaseReturn;
      await validatePurchaseReturn(tempDoc);
    }
  }
});

// Post-save hook to adjust stock and log changes when a purchase return is created
PurchaseReturnSchema.post("save", async function (doc) {
  try {
    const supplier = await Supplier.findById(doc.supplier);
    if (!supplier) {
      throw new Error("Supplier not found");
    }

    console.log("🔄 Processing purchase return:", doc._id);

    // Iterate over each product in the returned products array
    for (const returnedItem of doc.products) {
      console.log("📦 Processing returned item:", {
        productId: returnedItem.product,
        quantity: returnedItem.quantity,
        attributes: returnedItem.attributes,
      });

      const product = await Product.findById(returnedItem.product);
      if (product) {
        // If attributes are present in the return, match them with product attributes
        let totalReturned = 0;
        if (returnedItem.attributes && returnedItem.attributes.length > 0) {
          console.log("🔍 Processing attributes for return...");
          console.log(
            "📋 Product attributes:",
            product.attributes.map((attr) => ({
              name: attr.name,
              value: attr.value,
              totalStock: attr.totalStock,
              remainingStock: attr.remainingStock,
            }))
          );

          for (const returnedAttribute of returnedItem.attributes) {
            console.log("🔎 Looking for attribute match:", {
              returnedName: returnedAttribute.name,
              returnedValue: returnedAttribute.value,
              returnedQuantity: returnedAttribute.quantity,
            });

            // Skip processing if quantity is 0 or negative
            if (
              !returnedAttribute.quantity ||
              returnedAttribute.quantity <= 0
            ) {
              console.log("⏭️ Skipping attribute with zero/negative quantity");
              continue;
            }

            const productAttribute = product.attributes.find((attr) => {
              const nameMatch =
                attr.name.toLowerCase() ===
                returnedAttribute.name.toLowerCase();
              // Handle value comparison more flexibly
              const valueMatch =
                attr.value === returnedAttribute.value ||
                String(attr.value) === String(returnedAttribute.value) ||
                (returnedAttribute.value === "" &&
                  (attr.value === "" ||
                    attr.value === null ||
                    attr.value === undefined)) ||
                (attr.value === "" &&
                  (returnedAttribute.value === null ||
                    returnedAttribute.value === undefined));

              console.log("🔍 Attribute comparison:", {
                productName: attr.name,
                productValue: attr.value,
                returnedName: returnedAttribute.name,
                returnedValue: returnedAttribute.value,
                nameMatch,
                valueMatch,
              });

              return nameMatch && valueMatch;
            });

            if (productAttribute) {
              console.log("✅ Found matching attribute, reducing stock:", {
                attributeName: productAttribute.name,
                currentTotalStock: productAttribute.totalStock,
                currentRemainingStock: productAttribute.remainingStock,
                quantityToReduce: returnedAttribute.quantity,
              });

              // Update the stock for the matching attribute with safeguards
              totalReturned += returnedAttribute.quantity;

              // Add safeguards to prevent negative attribute stock
              const newAttrTotalStock = Math.max(
                0,
                productAttribute.totalStock - returnedAttribute.quantity
              );
              const newAttrRemainingStock = Math.max(
                0,
                productAttribute.remainingStock - returnedAttribute.quantity
              );

              if (
                newAttrTotalStock !==
                productAttribute.totalStock - returnedAttribute.quantity
              ) {
                console.warn(
                  `⚠️ Attribute ${returnedAttribute.name}:${returnedAttribute.value} total stock would go negative, setting to 0`
                );
              }
              if (
                newAttrRemainingStock !==
                productAttribute.remainingStock - returnedAttribute.quantity
              ) {
                console.warn(
                  `⚠️ Attribute ${returnedAttribute.name}:${returnedAttribute.value} remaining stock would go negative, setting to 0`
                );
              }

              productAttribute.totalStock = newAttrTotalStock;
              productAttribute.remainingStock = newAttrRemainingStock;

              console.log("📉 Updated attribute stock:", {
                newTotalStock: productAttribute.totalStock,
                newRemainingStock: productAttribute.remainingStock,
              });
            } else {
              console.log("❌ No matching product attribute found for:", {
                name: returnedAttribute.name,
                value: returnedAttribute.value,
              });
            }
          }

          if (totalReturned > 0) {
            console.log("📉 Reducing product inventory by:", totalReturned);

            // Add safeguards to prevent negative stock
            const newTotalStock = Math.max(
              0,
              product.inventoryDetails.totalStock - totalReturned
            );
            const newRemainingStock = Math.max(
              0,
              product.inventoryDetails.remainingStock - totalReturned
            );

            if (
              newTotalStock !==
              product.inventoryDetails.totalStock - totalReturned
            ) {
              console.warn("⚠️ Total stock would go negative, setting to 0");
            }
            if (
              newRemainingStock !==
              product.inventoryDetails.remainingStock - totalReturned
            ) {
              console.warn(
                "⚠️ Remaining stock would go negative, setting to 0"
              );
            }

            product.inventoryDetails.totalStock = newTotalStock;
            product.inventoryDetails.remainingStock = newRemainingStock;
          }
        } else {
          // If no attributes are present, update the general inventory
          if (returnedItem.quantity && returnedItem.quantity > 0) {
            console.log(
              "📉 Reducing general inventory by:",
              returnedItem.quantity
            );

            // Add safeguards to prevent negative stock
            const newTotalStock = Math.max(
              0,
              product.inventoryDetails.totalStock - returnedItem.quantity
            );
            const newRemainingStock = Math.max(
              0,
              product.inventoryDetails.remainingStock - returnedItem.quantity
            );

            if (
              newTotalStock !==
              product.inventoryDetails.totalStock - returnedItem.quantity
            ) {
              console.warn("⚠️ Total stock would go negative, setting to 0");
            }
            if (
              newRemainingStock !==
              product.inventoryDetails.remainingStock - returnedItem.quantity
            ) {
              console.warn(
                "⚠️ Remaining stock would go negative, setting to 0"
              );
            }

            product.inventoryDetails.totalStock = newTotalStock;
            product.inventoryDetails.remainingStock = newRemainingStock;
          }
        }

        // Save the updated product
        await product.save();
        console.log("💾 Product saved with updated inventory");

        // Log the inventory change
        const quantityChange = -(totalReturned > 0
          ? totalReturned
          : returnedItem.quantity || 0);
        if (quantityChange < 0) {
          // Only log if there's an actual change
          await InventoryTracking.create({
            product: returnedItem.product,
            actionType: InventoryActionType.PURCHASE_RETURNED,
            quantityChange: quantityChange, // Negative because stock is being reduced
            source: {
              type: "PURCHASE_RETURN",
              id: doc._id,
            },
            metadata: {
              returnDetails: {
                price: returnedItem.price,
                refundAmount: returnedItem.refundAmount,
                attributes: returnedItem.attributes,
                reason: returnedItem.reason,
                originalPurchase: doc.originalPurchase,
              },
            },
          });
          console.log(
            "📊 Inventory tracking logged with quantity change:",
            quantityChange
          );
        }
      } else {
        console.log("❌ Product not found:", returnedItem.product);
      }
    }
    console.log("✅ Purchase return processing completed");
  } catch (error) {
    console.error("💥 Error in purchase return post-save hook:", error as any);
  }
});

// Helper function to restore stock when purchase return is deleted
async function restorePurchaseReturnStock(doc: IPurchaseReturn) {
  try {
    console.log("🔄 Restoring stock for deleted purchase return:", doc._id);

    for (const returnedItem of doc.products) {
      console.log("📦 Processing returned item for restoration:", {
        productId: returnedItem.product,
        quantity: returnedItem.quantity,
        attributes: returnedItem.attributes,
      });

      const product = await Product.findById(returnedItem.product);
      if (!product) {
        console.log(
          "❌ Product not found for restoration:",
          returnedItem.product
        );
        continue;
      }

      // Update inventory - restore the previously returned stock
      let totalToRestore = 0;
      if (returnedItem.attributes && returnedItem.attributes.length > 0) {
        console.log("🔍 Processing attributes for restoration...");

        for (const returnedAttribute of returnedItem.attributes) {
          console.log("🔎 Looking for attribute to restore:", {
            returnedName: returnedAttribute.name,
            returnedValue: returnedAttribute.value,
            returnedQuantity: returnedAttribute.quantity,
          });

          // Skip processing if quantity is 0 or negative
          if (!returnedAttribute.quantity || returnedAttribute.quantity <= 0) {
            console.log(
              "⏭️ Skipping attribute with zero/negative quantity for restoration"
            );
            continue;
          }

          const productAttribute = product.attributes.find((attr) => {
            const nameMatch =
              attr.name.toLowerCase() === returnedAttribute.name.toLowerCase();
            // Use same flexible matching logic as save hook
            const valueMatch =
              attr.value === returnedAttribute.value ||
              String(attr.value) === String(returnedAttribute.value) ||
              (returnedAttribute.value === "" &&
                (attr.value === "" ||
                  attr.value === null ||
                  attr.value === undefined)) ||
              (attr.value === "" &&
                (returnedAttribute.value === null ||
                  returnedAttribute.value === undefined));

            return nameMatch && valueMatch;
          });

          if (productAttribute) {
            console.log("✅ Found matching attribute, restoring stock:", {
              attributeName: productAttribute.name,
              currentTotalStock: productAttribute.totalStock,
              currentRemainingStock: productAttribute.remainingStock,
              quantityToRestore: returnedAttribute.quantity,
            });

            totalToRestore += returnedAttribute.quantity;
            productAttribute.totalStock += returnedAttribute.quantity;
            productAttribute.remainingStock += returnedAttribute.quantity;

            console.log("📈 Restored attribute stock:", {
              newTotalStock: productAttribute.totalStock,
              newRemainingStock: productAttribute.remainingStock,
            });
          } else {
            console.log(
              "❌ No matching product attribute found for restoration:",
              {
                name: returnedAttribute.name,
                value: returnedAttribute.value,
              }
            );
          }
        }

        if (totalToRestore > 0) {
          console.log("📈 Restoring product inventory by:", totalToRestore);
          product.inventoryDetails.totalStock += totalToRestore;
          product.inventoryDetails.remainingStock += totalToRestore;
        }
      } else {
        // If no attributes are present, restore the general inventory
        if (returnedItem.quantity && returnedItem.quantity > 0) {
          console.log(
            "📈 Restoring general inventory by:",
            returnedItem.quantity
          );
          product.inventoryDetails.totalStock += returnedItem.quantity;
          product.inventoryDetails.remainingStock += returnedItem.quantity;
          totalToRestore = returnedItem.quantity;
        }
      }

      // Save the updated product
      await product.save();
      console.log("💾 Product saved with restored inventory");

      // Log the inventory change
      const quantityChange =
        totalToRestore > 0 ? totalToRestore : returnedItem.quantity || 0;
      if (quantityChange > 0) {
        // Only log if there's an actual change
        await InventoryTracking.create({
          product: returnedItem.product,
          actionType: InventoryActionType.PURCHASE_DELETE,
          quantityChange: quantityChange, // Positive because stock is being restored
          source: {
            type: "PURCHASE_RETURN_DELETE",
            id: doc._id,
          },
          metadata: {
            returnDetails: {
              price: returnedItem.price,
              refundAmount: returnedItem.refundAmount,
              attributes: returnedItem.attributes,
              reason: returnedItem.reason,
              originalPurchase: doc.originalPurchase,
            },
          },
        });
        console.log(
          "📊 Inventory tracking logged for restoration with quantity change:",
          quantityChange
        );
      }
    }
    console.log("✅ Purchase return stock restoration completed");
  } catch (error) {
    console.error(
      "💥 Error in purchase return stock restoration:",
      error as any
    );
  }
}

// Pre-remove hooks to adjust stock and log changes when a purchase return is deleted
PurchaseReturnSchema.pre(
  "deleteOne",
  { document: true },
  async function (this: IPurchaseReturn) {
    await restorePurchaseReturnStock(this);
  }
);

PurchaseReturnSchema.pre("findOneAndDelete", async function () {
  const doc = await this.model.findOne(this.getQuery());
  if (doc) {
    await restorePurchaseReturnStock(doc);
  }
});

// Additional delete method coverage
PurchaseReturnSchema.pre("deleteMany", async function () {
  const docs = await this.model.find(this.getQuery());
  for (const doc of docs) {
    await restorePurchaseReturnStock(doc);
  }
});

// Pre-update hooks to handle stock changes when purchase return is updated
PurchaseReturnSchema.pre("findOneAndUpdate", async function () {
  console.log("🔄 Purchase return update detected - handling stock changes");

  // Get the original document before update
  const originalDoc = await this.model.findOne(this.getQuery());
  if (originalDoc) {
    console.log(
      "📋 Found original purchase return for update:",
      originalDoc._id
    );
    // Store original data for comparison in post-update hook
    (this as any)._originalPurchaseReturn = originalDoc.toObject();
  }
});

PurchaseReturnSchema.post("findOneAndUpdate", async function (doc) {
  if (!doc) return;

  console.log("🔄 Processing purchase return update - comparing changes");
  const originalDoc = (this as any)._originalPurchaseReturn;

  if (originalDoc) {
    // First, restore stock from the original return
    console.log("📈 Restoring stock from original purchase return");
    await restorePurchaseReturnStock(originalDoc);

    // Then, apply stock reduction from the updated return
    console.log("📉 Applying stock reduction from updated purchase return");
    // Trigger the same logic as post-save hook by calling the stock reduction
    // We need to manually process the updated document
    await processPurchaseReturnStockReduction(doc);
  }
});

// Helper function to process stock reduction (extracted from post-save hook logic)
async function processPurchaseReturnStockReduction(doc: IPurchaseReturn) {
  try {
    const supplier = await Supplier.findById(doc.supplier);
    if (!supplier) {
      throw new Error("Supplier not found");
    }

    console.log("🔄 Processing purchase return stock reduction:", doc._id);

    // Iterate over each product in the returned products array
    for (const returnedItem of doc.products) {
      console.log("📦 Processing returned item:", {
        productId: returnedItem.product,
        quantity: returnedItem.quantity,
        attributes: returnedItem.attributes,
      });

      const product = await Product.findById(returnedItem.product);
      if (product) {
        // If attributes are present in the return, match them with product attributes
        let totalReturned = 0;
        if (returnedItem.attributes && returnedItem.attributes.length > 0) {
          console.log("🔍 Processing attributes for return...");

          for (const returnedAttribute of returnedItem.attributes) {
            console.log("🔎 Looking for attribute match:", {
              returnedName: returnedAttribute.name,
              returnedValue: returnedAttribute.value,
              returnedQuantity: returnedAttribute.quantity,
            });

            // Skip processing if quantity is 0 or negative
            if (
              !returnedAttribute.quantity ||
              returnedAttribute.quantity <= 0
            ) {
              console.log("⏭️ Skipping attribute with zero/negative quantity");
              continue;
            }

            const productAttribute = product.attributes.find((attr) => {
              const nameMatch =
                attr.name.toLowerCase() ===
                returnedAttribute.name.toLowerCase();
              // Handle value comparison more flexibly
              const valueMatch =
                attr.value === returnedAttribute.value ||
                String(attr.value) === String(returnedAttribute.value) ||
                (returnedAttribute.value === "" &&
                  (attr.value === "" ||
                    attr.value === null ||
                    attr.value === undefined)) ||
                (attr.value === "" &&
                  (returnedAttribute.value === null ||
                    returnedAttribute.value === undefined));

              return nameMatch && valueMatch;
            });

            if (productAttribute) {
              console.log("✅ Found matching attribute, reducing stock:", {
                attributeName: productAttribute.name,
                currentTotalStock: productAttribute.totalStock,
                currentRemainingStock: productAttribute.remainingStock,
                quantityToReduce: returnedAttribute.quantity,
              });

              // Update the stock for the matching attribute with safeguards
              totalReturned += returnedAttribute.quantity;

              // Add safeguards to prevent negative attribute stock
              const newAttrTotalStock = Math.max(
                0,
                productAttribute.totalStock - returnedAttribute.quantity
              );
              const newAttrRemainingStock = Math.max(
                0,
                productAttribute.remainingStock - returnedAttribute.quantity
              );

              if (
                newAttrTotalStock !==
                productAttribute.totalStock - returnedAttribute.quantity
              ) {
                console.warn(
                  `⚠️ Attribute ${returnedAttribute.name}:${returnedAttribute.value} total stock would go negative, setting to 0`
                );
              }
              if (
                newAttrRemainingStock !==
                productAttribute.remainingStock - returnedAttribute.quantity
              ) {
                console.warn(
                  `⚠️ Attribute ${returnedAttribute.name}:${returnedAttribute.value} remaining stock would go negative, setting to 0`
                );
              }

              productAttribute.totalStock = newAttrTotalStock;
              productAttribute.remainingStock = newAttrRemainingStock;

              console.log("📉 Updated attribute stock:", {
                newTotalStock: productAttribute.totalStock,
                newRemainingStock: productAttribute.remainingStock,
              });
            } else {
              console.log("❌ No matching product attribute found for:", {
                name: returnedAttribute.name,
                value: returnedAttribute.value,
              });
            }
          }

          if (totalReturned > 0) {
            console.log("📉 Reducing product inventory by:", totalReturned);

            // Add safeguards to prevent negative stock
            const newTotalStock = Math.max(
              0,
              product.inventoryDetails.totalStock - totalReturned
            );
            const newRemainingStock = Math.max(
              0,
              product.inventoryDetails.remainingStock - totalReturned
            );

            if (
              newTotalStock !==
              product.inventoryDetails.totalStock - totalReturned
            ) {
              console.warn("⚠️ Total stock would go negative, setting to 0");
            }
            if (
              newRemainingStock !==
              product.inventoryDetails.remainingStock - totalReturned
            ) {
              console.warn(
                "⚠️ Remaining stock would go negative, setting to 0"
              );
            }

            product.inventoryDetails.totalStock = newTotalStock;
            product.inventoryDetails.remainingStock = newRemainingStock;
          }
        } else {
          // If no attributes are present, update the general inventory
          if (returnedItem.quantity && returnedItem.quantity > 0) {
            console.log(
              "📉 Reducing general inventory by:",
              returnedItem.quantity
            );

            // Add safeguards to prevent negative stock
            const newTotalStock = Math.max(
              0,
              product.inventoryDetails.totalStock - returnedItem.quantity
            );
            const newRemainingStock = Math.max(
              0,
              product.inventoryDetails.remainingStock - returnedItem.quantity
            );

            if (
              newTotalStock !==
              product.inventoryDetails.totalStock - returnedItem.quantity
            ) {
              console.warn("⚠️ Total stock would go negative, setting to 0");
            }
            if (
              newRemainingStock !==
              product.inventoryDetails.remainingStock - returnedItem.quantity
            ) {
              console.warn(
                "⚠️ Remaining stock would go negative, setting to 0"
              );
            }

            product.inventoryDetails.totalStock = newTotalStock;
            product.inventoryDetails.remainingStock = newRemainingStock;
          }
        }

        // Save the updated product
        await product.save();
        console.log("💾 Product saved with updated inventory");

        // Log the inventory change
        const quantityChange = -(totalReturned > 0
          ? totalReturned
          : returnedItem.quantity || 0);
        if (quantityChange < 0) {
          // Only log if there's an actual change
          await InventoryTracking.create({
            product: returnedItem.product,
            actionType: InventoryActionType.PURCHASE_RETURNED,
            quantityChange: quantityChange, // Negative because stock is being reduced
            source: {
              type: "PURCHASE_RETURN_UPDATE",
              id: doc._id,
            },
            metadata: {
              returnDetails: {
                price: returnedItem.price,
                refundAmount: returnedItem.refundAmount,
                attributes: returnedItem.attributes,
                reason: returnedItem.reason,
                originalPurchase: doc.originalPurchase,
              },
            },
          });
          console.log(
            "📊 Inventory tracking logged with quantity change:",
            quantityChange
          );
        }
      } else {
        console.log("❌ Product not found:", returnedItem.product);
      }
    }
    console.log("✅ Purchase return stock reduction processing completed");
  } catch (error) {
    console.error("💥 Error in purchase return stock reduction:", error as any);
  }
}

export const PurchaseReturn = model<IPurchaseReturn>(
  "PurchaseReturn",
  PurchaseReturnSchema
);
