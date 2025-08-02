import cron from 'node-cron';
import {DiscountBrandModel, DiscountCategoryModel, DiscountIndividualModel} from '../models/attribute.model';
import {Product} from "../models/product.model";

// Function to update discount prices
async function updateDiscountPrices() {
    const now = new Date().toISOString().split('T')[0]; // Get current date in YYYY-MM-DD format

    // Check for active brand discounts
    const activeBrandDiscount = await DiscountBrandModel.findOne({
        isActive: true,
        startDate: { $lte: now },
        endDate: { $gte: now },
    }).exec();

    if (activeBrandDiscount) {
        const products = await Product.find({ brand: activeBrandDiscount.brand }).exec();
        for (const product of products) {
            product.discountPrice = product.sellingPrice * (1 - activeBrandDiscount.discount / 100);
            await product.save();
        }
        console.log('Brand discount prices updated successfully.');
        return; // Exit after applying brand discount
    }

    // Check for active category discounts
    const activeCategoryDiscount = await DiscountCategoryModel.findOne({
        isActive: true,
        startDate: { $lte: now },
        endDate: { $gte: now },
    }).exec();

    if (activeCategoryDiscount) {
        const products = await Product.find({ category: activeCategoryDiscount.category }).exec();
        for (const product of products) {
            product.discountPrice = product.sellingPrice * (1 - activeCategoryDiscount.discount / 100);
            await product.save();
        }
        console.log('Category discount prices updated successfully.');
        return; // Exit after applying category discount
    }

    // Check for active individual discounts
    const activeIndividualDiscount = await DiscountIndividualModel.findOne({
        isActive: true,
        startDate: { $lte: now },
        endDate: { $gte: now },
    }).exec();

    if (activeIndividualDiscount) {
        const product = await Product.findById(activeIndividualDiscount.product).exec();
        if (product) {
            product.discountPrice = product.sellingPrice * (1 - activeIndividualDiscount.discount / 100);
            await product.save();
        }
        console.log('Individual discount price updated successfully.');
        return; // Exit after applying individual discount
    }

    console.log('No active discounts found.');
}
async function deactivateExpiredDiscounts() {
    const now = new Date().toISOString().split('T')[0]; // Current date in YYYY-MM-DD

    // 1. Deactivate expired Brand discounts and reset prices
    const expiredBrandDiscounts = await DiscountBrandModel.find({
        endDate: { $lt: now },
        isActive: true,
    }).exec();

    for (const discount of expiredBrandDiscounts) {
        // Reset discountPrice for products under this brand
        await Product.updateMany(
            { brand: discount.brand },
            { $unset: { discountPrice: 1 } }, // Removes discountPrice field
        ).exec();

        // Deactivate the discount
        discount.isActive = false;
        await discount.save();
    }

    // 2. Deactivate expired Category discounts and reset prices
    const expiredCategoryDiscounts = await DiscountCategoryModel.find({
        endDate: { $lt: now },
        isActive: true,
    }).exec();

    for (const discount of expiredCategoryDiscounts) {
        // Reset discountPrice for products in this category/subCategory
        await Product.updateMany(
            {
                category: discount.category,
                subCategory: discount.subCategory,
            },
            { $unset: { discountPrice: 1 } },
        ).exec();

        discount.isActive = false;
        await discount.save();
    }

    // 3. Deactivate expired Individual discounts and reset prices
    const expiredIndividualDiscounts = await DiscountIndividualModel.find({
        endDate: { $lt: now },
        isActive: true,
    }).exec();

    for (const discount of expiredIndividualDiscounts) {
        // Reset discountPrice for the specific product
        await Product.findByIdAndUpdate(
            discount.product,
            { $unset: { discountPrice: 1 } },
        ).exec();

        discount.isActive = false;
        await discount.save();
    }

    console.log('Expired discounts deactivated and prices reset.');
}
// Schedule the cron job to run every day at midnight
cron.schedule('0 0 * * *', async () => {
    console.log('Running midnight discount check...');
    try {
        await deactivateExpiredDiscounts();
        await updateDiscountPrices();
    } catch (error) {
        console.error('Error updating discount prices:', error);
    }
});