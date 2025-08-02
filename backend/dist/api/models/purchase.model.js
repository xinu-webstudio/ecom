"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PurchaseModel = void 0;
const mongoose_1 = require("mongoose");
const constants_1 = __importDefault(require("../constants"));
const inv_tracking_model_1 = require("./inv-tracking.model");
const product_model_1 = require("./product.model");
const expense_model_1 = require("./expense.model");
const supplier_model_1 = require("./supplier.model");
const pushNotification_model_1 = require("./pushNotification.model");
// Import Firebase Admin SDK (you'll need to install and configure this)
const firebase_admin_1 = __importDefault(require("firebase-admin"));
const attributesSchema = new mongoose_1.Schema({
    name: {
        type: String,
    },
    price: {
        type: Number,
    },
    paidAmount: {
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
});
const PurchaseSchema = new mongoose_1.Schema({
    billNo: {
        type: String,
    },
    products: [
        {
            product: {
                type: mongoose_1.Schema.Types.ObjectId,
                ref: constants_1.default.DB.PRODUCT,
            },
            quantity: {
                type: Number,
            },
            price: {
                type: Number,
            },
            paidAmount: {
                type: Number,
            },
            attributes: [attributesSchema],
            expiryDate: {
                type: String,
            },
        },
    ],
    discount: {
        type: Number,
    },
    discountType: String,
    totalAmount: Number,
    paid: Number,
    supplier: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: constants_1.default.DB.SUPPLIER,
    },
}, { timestamps: true });
/**
 * Send notifications to users who have requested to be notified about product restocks
 * @param productId The ID of the product that has been restocked
 * @param quantity The quantity that was added to the stock
 */
function sendRestockNotifications(productId, quantity) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            // Fetch the product with populated notifyMe array (assuming it contains user references)
            const product = yield product_model_1.Product.findById(productId).populate('notifyMe');
            if (!product || !product.notifyMe || product.notifyMe.length === 0) {
                // No users to notify or no such product
                console.log(`No users to notify for product ${productId}`);
                return;
            }
            // For each user in the notifyMe array, send a push notification
            for (const user of product.notifyMe) {
                if (!user.FCMToken) {
                    console.log(`User ${user._id} has no FCM token, skipping notification`);
                    continue;
                }
                // Create notification record in database
                const notificationData = {
                    token: user.FCMToken,
                    title: 'Product Restocked',
                    body: {
                        message: `${product.name} is now back in stock! ${quantity} unit(s) have been added.`,
                        productId: product._id,
                        productName: product.name,
                        quantity: quantity
                    },
                    type: 'RESTOCK_NOTIFICATION',
                    user: user._id,
                    isRead: false,
                    notificationStatus: 'pending'
                };
                // Save notification to database
                const notification = yield pushNotification_model_1.PushNotification.create(notificationData);
                // Send push notification via Firebase
                try {
                    yield firebase_admin_1.default.messaging().send({
                        token: user.FCMToken,
                        notification: {
                            title: 'Product Restocked',
                            body: `${product.name} is now back in stock! ${quantity} unit(s) have been added.`
                        },
                        data: {
                            type: 'RESTOCK_NOTIFICATION',
                            productId: product._id.toString(),
                            notificationId: notification._id.toString()
                        }
                    });
                    // Update notification status to sent
                    yield pushNotification_model_1.PushNotification.findByIdAndUpdate(notification._id, {
                        notificationStatus: 'sent'
                    });
                    console.log(`Successfully sent notification to user ${user._id} for product ${product.name}`);
                }
                catch (firebaseError) {
                    console.error(`Firebase push notification failed for user ${user._id}:`, firebaseError);
                    // Update notification status to failed
                    yield pushNotification_model_1.PushNotification.findByIdAndUpdate(notification._id, {
                        notificationStatus: 'failed'
                    });
                }
            }
            // Clear the notifyMe array as these users have now been notified
            product.notifyMe = [];
            yield product.save();
            console.log(`Processed restock notifications for ${product.name}`);
        }
        catch (error) {
            console.error('Error sending restock notifications:', error);
        }
    });
}
// Pre-save hook to track changes before saving
PurchaseSchema.pre("save", function () {
    return __awaiter(this, void 0, void 0, function* () {
        if (this.isNew) {
            // For new purchases, mark all products as new
            this._isNewPurchase = true;
            this._newProducts = this.products.map(p => ({
                product: p.product,
                quantity: p.quantity,
                price: p.price,
                attributes: p.attributes
            }));
            this._removedProducts = [];
            this._modifiedProducts = [];
        }
        else {
            // For existing purchases, we need to get the original state from the database
            // before any modifications were made to this document
            const originalDoc = yield exports.PurchaseModel.findById(this._id).lean();
            if (originalDoc) {
                this._isNewPurchase = false;
                // Find new products (products that weren't in the original)
                const newProducts = this.products.filter(currentProduct => !originalDoc.products.some(originalProduct => originalProduct.product.toString() === currentProduct.product.toString()));
                // Find removed products (products that were in original but not in current)
                const removedProducts = originalDoc.products.filter(originalProduct => !this.products.some(currentProduct => currentProduct.product.toString() === originalProduct.product.toString()));
                // Find modified products (products with quantity or attribute changes)
                const modifiedProducts = [];
                for (const currentProduct of this.products) {
                    const originalProduct = originalDoc.products.find(op => op.product.toString() === currentProduct.product.toString());
                    if (originalProduct) {
                        // Check for quantity changes
                        const quantityDiff = currentProduct.quantity - originalProduct.quantity;
                        // Check for attribute changes
                        const attributeChanges = compareAttributes(originalProduct.attributes, currentProduct.attributes);
                        if (quantityDiff !== 0 || attributeChanges.length > 0) {
                            modifiedProducts.push({
                                current: currentProduct,
                                original: originalProduct,
                                quantityDiff: quantityDiff,
                                attributeChanges: attributeChanges
                            });
                        }
                    }
                }
                this._newProducts = newProducts;
                this._removedProducts = removedProducts;
                this._modifiedProducts = modifiedProducts;
            }
        }
    });
});
// Pre-hook for findOneAndUpdate to track changes before updating
PurchaseSchema.pre("findOneAndUpdate", function () {
    return __awaiter(this, void 0, void 0, function* () {
        const update = this.getUpdate();
        const filter = this.getFilter();
        if (!filter._id) {
            return;
        }
        // Get the original document before update
        const originalDoc = yield exports.PurchaseModel.findById(filter._id).lean();
        if (!originalDoc) {
            return;
        }
        // Get the updated data
        const updateData = update.$set || update;
        const updatedProducts = updateData.products || originalDoc.products;
        // Find new products (products that weren't in the original)
        const newProducts = updatedProducts.filter((currentProduct) => !originalDoc.products.some(originalProduct => originalProduct.product.toString() === currentProduct.product.toString()));
        // Find removed products (products that were in original but not in current)
        const removedProducts = originalDoc.products.filter(originalProduct => !updatedProducts.some((currentProduct) => currentProduct.product.toString() === originalProduct.product.toString()));
        // Find modified products (products with quantity or attribute changes)
        const modifiedProducts = [];
        for (const currentProduct of updatedProducts) {
            const originalProduct = originalDoc.products.find(op => op.product.toString() === currentProduct.product.toString());
            if (originalProduct) {
                // Check for quantity changes
                const quantityDiff = currentProduct.quantity - originalProduct.quantity;
                // Check for attribute changes
                const attributeChanges = compareAttributes(originalProduct.attributes, currentProduct.attributes);
                if (quantityDiff !== 0 || attributeChanges.length > 0) {
                    modifiedProducts.push({
                        current: currentProduct,
                        original: originalProduct,
                        quantityDiff: quantityDiff,
                        attributeChanges: attributeChanges
                    });
                }
            }
        }
        // Store the changes in the query context for the post hook
        this._inventoryChanges = {
            isNewPurchase: false,
            newProducts: newProducts,
            removedProducts: removedProducts,
            modifiedProducts: modifiedProducts,
            purchaseId: filter._id
        };
    });
});
// Helper function to compare attributes between original and current
function compareAttributes(originalAttributes = [], currentAttributes = []) {
    const changes = [];
    // Create maps for easier comparison
    const originalMap = new Map();
    const currentMap = new Map();
    // Build original attributes map
    for (const attr of originalAttributes) {
        if (attr.name) {
            // Handle attributes with or without value field
            const value = attr.value !== undefined ? String(attr.value) : 'undefined';
            const key = `${attr.name.toLowerCase()}_${value}`;
            originalMap.set(key, attr);
        }
    }
    // Build current attributes map
    for (const attr of currentAttributes) {
        if (attr.name) {
            // Handle attributes with or without value field
            const value = attr.value !== undefined ? String(attr.value) : 'undefined';
            const key = `${attr.name.toLowerCase()}_${value}`;
            currentMap.set(key, attr);
        }
    }
    // Check for new or modified attributes
    for (const [key, currentAttr] of currentMap) {
        const originalAttr = originalMap.get(key);
        if (!originalAttr) {
            // New attribute
            changes.push({
                type: 'added',
                attribute: currentAttr,
                quantityDiff: currentAttr.quantity || 0
            });
        }
        else if ((originalAttr.quantity || 0) !== (currentAttr.quantity || 0)) {
            // Modified attribute quantity
            changes.push({
                type: 'modified',
                attribute: currentAttr,
                originalAttribute: originalAttr,
                quantityDiff: (currentAttr.quantity || 0) - (originalAttr.quantity || 0)
            });
        }
    }
    // Check for removed attributes
    for (const [key, originalAttr] of originalMap) {
        if (!currentMap.has(key)) {
            // Removed attribute
            changes.push({
                type: 'removed',
                attribute: originalAttr,
                quantityDiff: -(originalAttr.quantity || 0)
            });
        }
    }
    return changes;
}
// Post-hook for findOneAndUpdate to process inventory changes
PurchaseSchema.post("findOneAndUpdate", function () {
    return __awaiter(this, void 0, void 0, function* () {
        const inventoryChanges = this._inventoryChanges;
        if (!inventoryChanges) {
            return;
        }
        try {
            const { isNewPurchase, newProducts, removedProducts, modifiedProducts, purchaseId } = inventoryChanges;
            // Update supplier's products array with new products for updates
            if (newProducts.length > 0) {
                const updatedDoc = yield exports.PurchaseModel.findById(purchaseId).populate('supplier');
                if (updatedDoc && updatedDoc.supplier) {
                    const supplier = updatedDoc.supplier;
                    const productIds = newProducts.map((item) => item.product);
                    // Add products to supplier's products array if not already present
                    const uniqueProductIds = productIds.filter((productId) => !supplier.products.some(existingId => existingId.toString() === productId.toString()));
                    if (uniqueProductIds.length > 0) {
                        supplier.products.push(...uniqueProductIds);
                        yield supplier.save();
                        console.log(`✅ Added ${uniqueProductIds.length} new products to supplier ${supplier.name} via update`);
                    }
                }
            }
            // Process removed products first (reduce inventory)
            for (const productItem of removedProducts) {
                yield processInventoryRemoval(productItem, purchaseId);
            }
            // Process new products (add inventory)
            for (const productItem of newProducts) {
                yield processInventoryAddition(productItem, purchaseId, isNewPurchase);
            }
            // Process modified products (adjust inventory based on quantity and attribute changes)
            for (const modifiedProduct of modifiedProducts) {
                // Handle main quantity changes (for products without attributes or general quantity changes)
                if (modifiedProduct.quantityDiff !== 0 && (!modifiedProduct.current.attributes || modifiedProduct.current.attributes.length === 0)) {
                    if (modifiedProduct.quantityDiff > 0) {
                        // Quantity increased - add the difference
                        const tempProduct = Object.assign(Object.assign({}, modifiedProduct.current), { quantity: modifiedProduct.quantityDiff });
                        yield processInventoryAddition(tempProduct, purchaseId, false);
                    }
                    else if (modifiedProduct.quantityDiff < 0) {
                        // Quantity decreased - remove the difference
                        const tempProduct = Object.assign(Object.assign({}, modifiedProduct.current), { quantity: Math.abs(modifiedProduct.quantityDiff) });
                        yield processInventoryRemoval(tempProduct, purchaseId);
                    }
                }
                // Handle attribute changes
                if (modifiedProduct.attributeChanges && modifiedProduct.attributeChanges.length > 0) {
                    for (const attrChange of modifiedProduct.attributeChanges) {
                        if (attrChange.type === 'added' && attrChange.quantityDiff > 0) {
                            // Add inventory for new attributes
                            const tempProduct = {
                                product: modifiedProduct.current.product,
                                quantity: 0, // We'll use attributes for quantity
                                price: modifiedProduct.current.price,
                                attributes: [attrChange.attribute]
                            };
                            yield processInventoryAddition(tempProduct, purchaseId, false);
                        }
                        else if (attrChange.type === 'modified' && attrChange.quantityDiff !== 0) {
                            if (attrChange.quantityDiff > 0) {
                                // Add inventory for increased attributes (only the difference)
                                const tempProduct = {
                                    product: modifiedProduct.current.product,
                                    quantity: 0, // We'll use attributes for quantity
                                    price: modifiedProduct.current.price,
                                    attributes: [Object.assign(Object.assign({}, attrChange.attribute), { quantity: attrChange.quantityDiff // Only the difference
                                         })]
                                };
                                yield processInventoryAddition(tempProduct, purchaseId, false);
                            }
                            else {
                                // Remove inventory for decreased attributes (only the difference)
                                const tempProduct = {
                                    product: modifiedProduct.current.product,
                                    quantity: 0, // We'll use attributes for quantity
                                    price: modifiedProduct.current.price,
                                    attributes: [Object.assign(Object.assign({}, attrChange.attribute), { quantity: Math.abs(attrChange.quantityDiff) // Only the difference
                                         })]
                                };
                                yield processInventoryRemoval(tempProduct, purchaseId);
                            }
                        }
                        else if (attrChange.type === 'removed' && attrChange.quantityDiff < 0) {
                            // Remove inventory for removed attributes
                            const tempProduct = {
                                product: modifiedProduct.current.product,
                                quantity: 0, // We'll use attributes for quantity
                                price: modifiedProduct.current.price,
                                attributes: [Object.assign(Object.assign({}, attrChange.attribute), { quantity: Math.abs(attrChange.quantityDiff) })]
                            };
                            yield processInventoryRemoval(tempProduct, purchaseId);
                        }
                    }
                }
            }
        }
        catch (error) {
            console.error(error);
        }
    });
});
// Post-save hook to adjust stock and log dashboard change when a purchase is created or updated
PurchaseSchema.post("save", function (doc) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const supplier = yield supplier_model_1.Supplier.findById(doc.supplier);
            if (!supplier) {
                throw new Error("Supplier not found");
            }
            const isNewPurchase = doc._isNewPurchase;
            const newProducts = doc._newProducts || [];
            const removedProducts = doc._removedProducts || [];
            const modifiedProducts = doc._modifiedProducts || [];
            // Update supplier's products array with new products
            if (newProducts.length > 0 || isNewPurchase) {
                const productsToAdd = isNewPurchase ? doc.products : newProducts;
                const productIds = productsToAdd.map((item) => item.product);
                // Add products to supplier's products array if not already present
                const uniqueProductIds = productIds.filter((productId) => !supplier.products.some(existingId => existingId.toString() === productId.toString()));
                if (uniqueProductIds.length > 0) {
                    supplier.products.push(...uniqueProductIds);
                    yield supplier.save();
                    console.log(`✅ Added ${uniqueProductIds.length} new products to supplier ${supplier.name}`);
                }
            }
            // Process removed products first (reduce inventory)
            for (const productItem of removedProducts) {
                yield processInventoryRemoval(productItem, doc._id);
            }
            // Process new products (add inventory)
            for (const productItem of newProducts) {
                yield processInventoryAddition(productItem, doc._id, isNewPurchase);
            }
            // Process modified products (adjust inventory based on quantity and attribute changes)
            for (const modifiedProduct of modifiedProducts) {
                // Handle main quantity changes (for products without attributes or general quantity changes)
                if (modifiedProduct.quantityDiff !== 0 && (!modifiedProduct.current.attributes || modifiedProduct.current.attributes.length === 0)) {
                    if (modifiedProduct.quantityDiff > 0) {
                        // Quantity increased - add the difference
                        const tempProduct = Object.assign(Object.assign({}, modifiedProduct.current), { quantity: modifiedProduct.quantityDiff });
                        yield processInventoryAddition(tempProduct, doc._id, false);
                    }
                    else if (modifiedProduct.quantityDiff < 0) {
                        // Quantity decreased - remove the difference
                        const tempProduct = Object.assign(Object.assign({}, modifiedProduct.current), { quantity: Math.abs(modifiedProduct.quantityDiff) });
                        yield processInventoryRemoval(tempProduct, doc._id);
                    }
                }
                // Handle attribute changes
                if (modifiedProduct.attributeChanges && modifiedProduct.attributeChanges.length > 0) {
                    for (const attrChange of modifiedProduct.attributeChanges) {
                        if (attrChange.type === 'added' && attrChange.quantityDiff > 0) {
                            // Add inventory for new attributes
                            const tempProduct = {
                                product: modifiedProduct.current.product,
                                quantity: 0, // We'll use attributes for quantity
                                price: modifiedProduct.current.price,
                                attributes: [attrChange.attribute]
                            };
                            yield processInventoryAddition(tempProduct, doc._id, false);
                        }
                        else if (attrChange.type === 'modified' && attrChange.quantityDiff !== 0) {
                            if (attrChange.quantityDiff > 0) {
                                // Add inventory for increased attributes (only the difference)
                                const tempProduct = {
                                    product: modifiedProduct.current.product,
                                    quantity: 0, // We'll use attributes for quantity
                                    price: modifiedProduct.current.price,
                                    attributes: [Object.assign(Object.assign({}, attrChange.attribute), { quantity: attrChange.quantityDiff // Only the difference
                                         })]
                                };
                                yield processInventoryAddition(tempProduct, doc._id, false);
                            }
                            else {
                                // Remove inventory for decreased attributes (only the difference)
                                const tempProduct = {
                                    product: modifiedProduct.current.product,
                                    quantity: 0, // We'll use attributes for quantity
                                    price: modifiedProduct.current.price,
                                    attributes: [Object.assign(Object.assign({}, attrChange.attribute), { quantity: Math.abs(attrChange.quantityDiff) // Only the difference
                                         })]
                                };
                                yield processInventoryRemoval(tempProduct, doc._id);
                            }
                        }
                        else if (attrChange.type === 'removed' && attrChange.quantityDiff < 0) {
                            // Remove inventory for removed attributes
                            const tempProduct = {
                                product: modifiedProduct.current.product,
                                quantity: 0, // We'll use attributes for quantity
                                price: modifiedProduct.current.price,
                                attributes: [Object.assign(Object.assign({}, attrChange.attribute), { quantity: Math.abs(attrChange.quantityDiff) })]
                            };
                            yield processInventoryRemoval(tempProduct, doc._id);
                        }
                    }
                }
            }
        }
        catch (error) {
            console.error(error);
        }
    });
});
// Helper function to process inventory addition
function processInventoryAddition(productItem_1, purchaseId_1) {
    return __awaiter(this, arguments, void 0, function* (productItem, purchaseId, createExpense = true) {
        const product = yield product_model_1.Product.findById(productItem.product);
        if (!product)
            return;
        // Initialize inventory details if not already present
        if (!product.inventoryDetails) {
            product.inventoryDetails = {
                totalStock: 0,
                remainingStock: 0,
                usedStock: 0,
            };
        }
        // If attributes are present in the purchase, match them with product attributes
        let totalStock = 0, totalCost = 0;
        if (productItem.attributes && productItem.attributes.length > 0) {
            for (const purchaseAttribute of productItem.attributes) {
                const productAttribute = product.attributes.find((attr) => attr.name && purchaseAttribute.name &&
                    attr.name.toLowerCase() ===
                        purchaseAttribute.name.toLowerCase() &&
                    (attr.value === purchaseAttribute.value ||
                        (purchaseAttribute.value === undefined && attr.value) ||
                        (String(attr.value) === String(purchaseAttribute.value))));
                if (productAttribute) {
                    if (isNaN(productAttribute.totalStock)) {
                        productAttribute.totalStock = 0;
                    }
                    if (isNaN(productAttribute.remainingStock)) {
                        productAttribute.remainingStock = 0;
                    }
                    // Update the stock for the matching attribute
                    totalStock += purchaseAttribute.quantity || 0;
                    totalCost += purchaseAttribute.price || 0;
                    productAttribute.totalStock += purchaseAttribute.quantity || 0;
                    productAttribute.remainingStock += purchaseAttribute.quantity || 0;
                }
            }
            product.inventoryDetails.totalStock += totalStock;
            product.inventoryDetails.remainingStock += totalStock;
            // Send notifications about the restock if there are users to notify
            if (product.notifyMe && product.notifyMe.length > 0 && totalStock > 0) {
                yield sendRestockNotifications(product._id, totalStock);
            }
        }
        else {
            // If no attributes are present, update the general inventory
            product.inventoryDetails.remainingStock += productItem.quantity || 0;
            product.inventoryDetails.totalStock += productItem.quantity || 0;
            // Send notifications about the restock if there are users to notify
            if (product.notifyMe && product.notifyMe.length > 0 && productItem.quantity > 0) {
                yield sendRestockNotifications(product._id, productItem.quantity);
            }
        }
        // Save the updated product
        yield product.save();
        // Log the inventory change
        yield inv_tracking_model_1.InventoryTracking.create({
            product: productItem.product,
            actionType: inv_tracking_model_1.InventoryActionType.PURCHASE,
            quantityChange: totalStock > 0 ? totalStock : (productItem.quantity || 0),
            source: {
                type: constants_1.default.DB.PURCHASE,
                id: purchaseId,
            },
            metadata: {
                purchaseDetails: {
                    price: productItem.price,
                    attributes: productItem.attributes,
                },
            },
        });
        // Create an expense for the purchase only if specified
        if (createExpense) {
            let amt;
            if (productItem.attributes && productItem.attributes.length > 0) {
                // For products with attributes, use the totalCost calculated from attributes
                amt = totalCost;
            }
            else {
                // For products without attributes, use simple price * quantity
                amt = (productItem.price || 0) * (productItem.quantity || 0);
            }
            yield expense_model_1.Expense.create({
                expenseCategory: "purchase",
                date: new Date().toISOString(),
                description: `Purchase of ${product.name} (${productItem.quantity || 0} units)`,
                amount: amt || 0, // fallback to 0 if amt is somehow still NaN
                purchaseId: purchaseId,
            });
        }
    });
}
// Helper function to process inventory removal
function processInventoryRemoval(productItem, purchaseId) {
    return __awaiter(this, void 0, void 0, function* () {
        const product = yield product_model_1.Product.findById(productItem.product);
        if (!product)
            return;
        // If attributes are present, reduce stock for matching attributes
        let totalStock = 0;
        if (productItem.attributes && productItem.attributes.length > 0) {
            for (const purchaseAttribute of productItem.attributes) {
                const productAttribute = product.attributes.find((attr) => attr.name && purchaseAttribute.name &&
                    attr.name.toLowerCase() ===
                        purchaseAttribute.name.toLowerCase() &&
                    (attr.value === purchaseAttribute.value ||
                        (purchaseAttribute.value === undefined && attr.value) ||
                        (String(attr.value) === String(purchaseAttribute.value))));
                if (productAttribute) {
                    totalStock += purchaseAttribute.quantity || 0;
                    productAttribute.totalStock = Math.max(0, (productAttribute.totalStock || 0) - (purchaseAttribute.quantity || 0));
                    productAttribute.remainingStock = Math.max(0, (productAttribute.remainingStock || 0) - (purchaseAttribute.quantity || 0));
                }
            }
            product.inventoryDetails.totalStock = Math.max(0, (product.inventoryDetails.totalStock || 0) - totalStock);
            product.inventoryDetails.remainingStock = Math.max(0, (product.inventoryDetails.remainingStock || 0) - totalStock);
        }
        else {
            // If no attributes, reduce general inventory
            product.inventoryDetails.remainingStock = Math.max(0, (product.inventoryDetails.remainingStock || 0) - (productItem.quantity || 0));
            product.inventoryDetails.totalStock = Math.max(0, (product.inventoryDetails.totalStock || 0) - (productItem.quantity || 0));
        }
        // Save the updated product
        yield product.save();
        // Log the inventory change
        yield inv_tracking_model_1.InventoryTracking.create({
            product: productItem.product,
            actionType: inv_tracking_model_1.InventoryActionType.PURCHASE_UPDATE,
            quantityChange: -(totalStock > 0 ? totalStock : (productItem.quantity || 0)), // Negative for removal
            source: {
                type: constants_1.default.DB.PURCHASE,
                id: purchaseId,
            },
            metadata: {
                purchaseDetails: {
                    price: productItem.price,
                    attributes: productItem.attributes,
                },
            },
        });
    });
}
// 
// Helper function to handle purchase deletion logic
function handlePurchaseDelete(doc) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a;
        try {
            console.log("🔥 PURCHASE DELETE HANDLER TRIGGERED");
            console.log("📋 Purchase ID:", doc._id);
            console.log("📦 Products in purchase:", doc.products.length);
            // Iterate over each product in the products array
            for (const productItem of doc.products) {
                console.log("\n--- Processing Product ---");
                console.log("🏷️ Product ID:", productItem.product);
                console.log("📊 Purchase Quantity:", productItem.quantity);
                console.log("🏷️ Purchase Attributes:", JSON.stringify(productItem.attributes, null, 2));
                // Check if product exists and has either main quantity or attribute quantities
                const hasMainQuantity = productItem.quantity && productItem.quantity > 0;
                const hasAttributeQuantities = productItem.attributes && productItem.attributes.length > 0 &&
                    productItem.attributes.some(attr => attr.quantity && attr.quantity > 0);
                if (!productItem.product || (!hasMainQuantity && !hasAttributeQuantities)) {
                    console.log("❌ Invalid purchase document - missing product or no quantities found");
                    console.log("   - Main quantity:", productItem.quantity);
                    console.log("   - Has attributes:", ((_a = productItem.attributes) === null || _a === void 0 ? void 0 : _a.length) || 0);
                    if (productItem.attributes) {
                        console.log("   - Attribute quantities:", productItem.attributes.map(attr => `${attr.name}: ${attr.quantity}`));
                    }
                    throw new Error("Invalid purchase document");
                }
                const product = yield product_model_1.Product.findById(productItem.product);
                if (!product) {
                    console.log("❌ Product not found in database");
                    throw new Error("Product not found");
                }
                console.log("✅ Product found:", product.name);
                console.log("📊 Current Product Inventory BEFORE update:");
                console.log("   - Total Stock:", product.inventoryDetails.totalStock);
                console.log("   - Remaining Stock:", product.inventoryDetails.remainingStock);
                console.log("   - Used Stock:", product.inventoryDetails.usedStock);
                // Handle inventory removal for attributes or general inventory
                let totalStock = 0;
                if (productItem.attributes && productItem.attributes.length > 0) {
                    console.log("🔧 Processing ATTRIBUTE-BASED inventory");
                    console.log("📊 Product has", product.attributes.length, "attributes");
                    for (const purchaseAttribute of productItem.attributes) {
                        console.log("\n  🔍 Looking for attribute:", purchaseAttribute.name, "=", purchaseAttribute.value);
                        console.log("  📊 Attribute quantity to reduce:", purchaseAttribute.quantity);
                        const productAttribute = product.attributes.find((attr) => attr.name && purchaseAttribute.name &&
                            attr.name.toLowerCase() ===
                                purchaseAttribute.name.toLowerCase() &&
                            (attr.value === purchaseAttribute.value ||
                                (purchaseAttribute.value === undefined && attr.value) ||
                                (String(attr.value) === String(purchaseAttribute.value))));
                        if (productAttribute) {
                            console.log("  ✅ Found matching product attribute");
                            console.log("  📊 Attribute BEFORE update:");
                            console.log("     - Total Stock:", productAttribute.totalStock);
                            console.log("     - Remaining Stock:", productAttribute.remainingStock);
                            totalStock += purchaseAttribute.quantity || 0;
                            const oldTotalStock = productAttribute.totalStock || 0;
                            const oldRemainingStock = productAttribute.remainingStock || 0;
                            productAttribute.totalStock = Math.max(0, oldTotalStock - (purchaseAttribute.quantity || 0));
                            productAttribute.remainingStock = Math.max(0, oldRemainingStock - (purchaseAttribute.quantity || 0));
                            console.log("  📊 Attribute AFTER update:");
                            console.log("     - Total Stock:", productAttribute.totalStock, "(was", oldTotalStock, ")");
                            console.log("     - Remaining Stock:", productAttribute.remainingStock, "(was", oldRemainingStock, ")");
                        }
                        else {
                            console.log("  ❌ No matching product attribute found");
                        }
                    }
                    const oldInventoryTotal = product.inventoryDetails.totalStock || 0;
                    const oldInventoryRemaining = product.inventoryDetails.remainingStock || 0;
                    product.inventoryDetails.totalStock = Math.max(0, oldInventoryTotal - totalStock);
                    product.inventoryDetails.remainingStock = Math.max(0, oldInventoryRemaining - totalStock);
                    console.log("📊 Updated main inventory (attribute-based):");
                    console.log("   - Total Stock:", product.inventoryDetails.totalStock, "(was", oldInventoryTotal, ", reduced by", totalStock, ")");
                    console.log("   - Remaining Stock:", product.inventoryDetails.remainingStock, "(was", oldInventoryRemaining, ", reduced by", totalStock, ")");
                }
                else {
                    console.log("🔧 Processing GENERAL inventory (no attributes)");
                    // Update general inventory
                    if (product.inventoryDetails) {
                        const oldRemainingStock = product.inventoryDetails.remainingStock || 0;
                        const oldTotalStock = product.inventoryDetails.totalStock || 0;
                        product.inventoryDetails.remainingStock = Math.max(0, oldRemainingStock - (productItem.quantity || 0));
                        product.inventoryDetails.totalStock = Math.max(0, oldTotalStock - (productItem.quantity || 0));
                        console.log("📊 Updated general inventory:");
                        console.log("   - Total Stock:", product.inventoryDetails.totalStock, "(was", oldTotalStock, ", reduced by", productItem.quantity, ")");
                        console.log("   - Remaining Stock:", product.inventoryDetails.remainingStock, "(was", oldRemainingStock, ", reduced by", productItem.quantity, ")");
                    }
                    else {
                        console.log("❌ No inventory details found on product");
                    }
                }
                console.log("💾 Saving product...");
                yield product.save();
                console.log("✅ Product saved successfully");
                // Log the inventory change
                const quantityChange = -(totalStock > 0 ? totalStock : (productItem.quantity || 0));
                console.log("📝 Creating inventory tracking record with quantity change:", quantityChange);
                yield inv_tracking_model_1.InventoryTracking.create({
                    product: productItem.product,
                    actionType: inv_tracking_model_1.InventoryActionType.PURCHASE_DELETE,
                    quantityChange: quantityChange,
                    source: {
                        type: constants_1.default.DB.PURCHASE,
                        id: doc._id,
                    },
                    metadata: {
                        purchaseDetails: {
                            price: productItem.price,
                            attributes: productItem.attributes,
                        },
                    },
                });
                console.log("✅ Inventory tracking record created");
            }
            console.log("🎉 PURCHASE DELETE HANDLER COMPLETED SUCCESSFULLY");
        }
        catch (error) {
            console.error("💥 ERROR in purchase delete handler:", error);
            console.error("Stack trace:", error.stack);
        }
    });
}
// Post-remove hooks to adjust stock and log dashboard change when a purchase is deleted
PurchaseSchema.post("findOneAndDelete", function (doc) {
    return __awaiter(this, void 0, void 0, function* () {
        console.log("🔥 PURCHASE DELETE HOOK (findOneAndDelete) TRIGGERED");
        if (doc) {
            yield handlePurchaseDelete(doc);
        }
        else {
            console.log("❌ No document found in findOneAndDelete hook");
        }
    });
});
// Note: Only using findOneAndDelete hook as other delete hooks have TypeScript compatibility issues
exports.PurchaseModel = (0, mongoose_1.model)(constants_1.default.DB.PURCHASE, PurchaseSchema);
