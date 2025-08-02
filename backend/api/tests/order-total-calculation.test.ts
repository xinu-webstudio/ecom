import mongoose from "mongoose";
import { Order } from "../models/order.model";
import { Product } from "../models/product.model";
import { User } from "../models/user.model";
import { Category } from "../models/category.model";
import constants from "../constants";

describe("Order Total Calculation Tests", () => {
  let testUser: any;
  let testCategory: any;
  let testProducts: any[] = [];

  beforeEach(async () => {
    // Create test user
    testUser = await User.create({
      name: "Test User",
      email: "test@example.com",
      password: "password123",
      phone: "1234567890",
      role: "customer",
      gender: "male",
    });

    // Create test category
    testCategory = await Category.create({
      name: "Test Category",
      isActive: true,
    });

    // Create test products matching the order data
    const productData = [
      {
        name: "Dairy Milk Chocolate 46 gm",
        sellingPrice: 100,
        sku: "DAIRY-001",
      },
      { name: "Garlic / Lasun", sellingPrice: 175, sku: "GARLIC-001" },
      { name: "Onion / Pyaj Nepali", sellingPrice: 55, sku: "ONION-001" },
      { name: "Mushroom", sellingPrice: 250, sku: "MUSHROOM-001" },
    ];

    for (const data of productData) {
      const product = await Product.create({
        name: data.name,
        description: `Test ${data.name}`,
        sellingPrice: data.sellingPrice,
        sku: data.sku,
        category: testCategory._id,
        inventoryDetails: {
          totalStock: 100,
          remainingStock: 100,
          usedStock: 0,
          unit: "pcs",
          reorderPoint: 10,
        },
        attributes: [],
      });
      testProducts.push(product);
    }
  });

  afterEach(async () => {
    await Order.deleteMany({});
    await Product.deleteMany({});
    await User.deleteMany({});
    await Category.deleteMany({});
    testProducts = [];
  });

  describe("Server-side Total Calculation", () => {
    it("should calculate correct total amount from ordered products", async () => {
      // Create order with the same products as in the issue
      const orderData = {
        customer: testUser._id,
        shippingAddress: {
          fullname: "Test User",
          address: "Test Address",
          landmark: "Test Landmark",
          phone: "1234567890",
          email: "test@example.com",
          paymentStatus: "PENDING",
        },
        billingAddress: {
          fullname: "Test User",
          address: "Test Address",
          landmark: "Test Landmark",
          phone: "1234567890",
          email: "test@example.com",
        },
        orderedProducts: [
          { product: testProducts[0]._id, quantity: 1 }, // Dairy Milk: 1 × ₹100 = ₹100
          { product: testProducts[1]._id, quantity: 1 }, // Garlic: 1 × ₹175 = ₹175
          { product: testProducts[2]._id, quantity: 2 }, // Onion: 2 × ₹55 = ₹110
          { product: testProducts[3]._id, quantity: 1 }, // Mushroom: 1 × ₹250 = ₹250
        ],
        // Send wrong totals from client (simulating the bug)
        totalAmount: 475, // Wrong total
        billDetails: {
          subTotalItemPrice: 475, // Wrong subtotal
          shippingCost: 0,
          discount: 0,
          totalBill: 475,
        },
      };

      // Create the order
      const order = new Order(orderData);
      await order.save();

      // Expected total: 100 + 175 + (55 × 2) + 250 = 635
      const expectedTotal = 635;

      // Verify that server corrected the totals
      expect(order.billDetails.subTotalItemPrice).toBe(expectedTotal);
      expect(order.totalAmount).toBe(expectedTotal);
      expect(order.billDetails.totalBill).toBe(expectedTotal);
      expect(order.billDetails.totalDiscountAmount).toBe(0);
    });

    it("should handle products with discount prices", async () => {
      // Set discount price on one product
      testProducts[0].discountPrice = 80; // Dairy Milk discounted from ₹100 to ₹80
      await testProducts[0].save();

      const orderData = {
        customer: testUser._id,
        shippingAddress: {
          fullname: "Test User",
          address: "Test Address",
          landmark: "Test Landmark",
          phone: "1234567890",
          email: "test@example.com",
          paymentStatus: "PENDING",
        },
        billingAddress: {
          fullname: "Test User",
          address: "Test Address",
          landmark: "Test Landmark",
          phone: "1234567890",
          email: "test@example.com",
        },
        orderedProducts: [
          { product: testProducts[0]._id, quantity: 1 }, // Dairy Milk: 1 × ₹80 = ₹80 (discounted)
          { product: testProducts[1]._id, quantity: 1 }, // Garlic: 1 × ₹175 = ₹175
        ],
        totalAmount: 200, // Wrong total
        billDetails: {
          subTotalItemPrice: 200,
          shippingCost: 0,
          discount: 0,
          totalBill: 200,
        },
      };

      const order = new Order(orderData);
      await order.save();

      // Expected total: 80 + 175 = 255
      const expectedTotal = 255;

      expect(order.billDetails.subTotalItemPrice).toBe(expectedTotal);
      expect(order.totalAmount).toBe(expectedTotal);
      expect(order.billDetails.totalBill).toBe(expectedTotal);
    });

    it("should include shipping cost in total calculation", async () => {
      const orderData = {
        customer: testUser._id,
        shippingAddress: {
          fullname: "Test User",
          address: "Test Address",
          landmark: "Test Landmark",
          phone: "1234567890",
          email: "test@example.com",
          paymentStatus: "PENDING",
        },
        billingAddress: {
          fullname: "Test User",
          address: "Test Address",
          landmark: "Test Landmark",
          phone: "1234567890",
          email: "test@example.com",
        },
        orderedProducts: [
          { product: testProducts[0]._id, quantity: 1 }, // Dairy Milk: 1 × ₹100 = ₹100
        ],
        totalAmount: 100, // Wrong total (missing shipping)
        billDetails: {
          subTotalItemPrice: 100,
          shippingCost: 50, // ₹50 shipping
          discount: 0,
          totalBill: 100, // Wrong total
        },
      };

      const order = new Order(orderData);
      await order.save();

      // Expected: subtotal ₹100 + shipping ₹50 = ₹150
      expect(order.billDetails.subTotalItemPrice).toBe(100);
      expect(order.totalAmount).toBe(150);
      expect(order.billDetails.totalBill).toBe(150);
    });
  });
});
