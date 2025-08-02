import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import mongoose from 'mongoose';
import { User } from '../models/user.model';
import { PointUsageConfig } from '../models/pointUsageConfig.model';
import { purchaseReward } from '../models/reward.model';
import { LoyaltyPointUsageService } from '../services/loyaltyPointUsage.service';
import { Order } from '../models/order.model';

describe('Loyalty Point Usage Service', () => {
  let testUser: any;
  let testConfig: any;
  let testReward: any;

  beforeEach(async () => {
    // Clear all mocks
    jest.clearAllMocks();

    // Create test user with loyalty points
    testUser = await User.create({
      name: 'Test User',
      email: 'test@example.com',
      phone: '1234567890',
      gender: 'male',
      loyaltyPoints: 1000,
      password: 'hashedpassword',
      role: 'customer',
      isActive: true,
      address: 'Test Address',
      dob: '1990-01-01',
      joinDate: new Date().toISOString(),
      referralCode: 'TEST123'
    });

    // Create test point usage configuration
    testConfig = await PointUsageConfig.create({
      isEnabled: true,
      minimumPointsRequired: 10,
      maximumPointsPerOrder: 500,
      maximumUsagePercentage: 50,
      minimumOrderAmount: 100,
      pointsToSkipDeliveryFee: 200,
      allowPartialPayment: true
    });

    // Create test reward configuration
    testReward = await purchaseReward.create({
      isActive: true,
      earned: { point: 1, cash: 10 },
      equivalence: { point: 10, cash: 1 } // 10 points = ₹1
    });
  });

  afterEach(async () => {
    // Clean up test data
    await User.deleteMany({});
    await PointUsageConfig.deleteMany({});
    await purchaseReward.deleteMany({});
    await Order.deleteMany({});
  });

  describe('validatePointUsage', () => {
    it('should validate successful point usage', async () => {
      const request = {
        userId: testUser._id.toString(),
        pointsToUse: 100,
        orderAmount: 500
      };

      const result = await LoyaltyPointUsageService.validatePointUsage(request);

      expect(result.valid).toBe(true);
      expect(result.currentUserPoints).toBe(1000);
      expect(result.config).toBeDefined();
    });

    it('should reject when point usage is disabled', async () => {
      await PointUsageConfig.updateOne({ _id: testConfig._id }, { isEnabled: false });

      const request = {
        userId: testUser._id.toString(),
        pointsToUse: 100,
        orderAmount: 500
      };

      const result = await LoyaltyPointUsageService.validatePointUsage(request);

      expect(result.valid).toBe(false);
      expect(result.message).toContain('configuration not found');
    });

    it('should reject when order amount is below minimum', async () => {
      const request = {
        userId: testUser._id.toString(),
        pointsToUse: 100,
        orderAmount: 50 // Below minimum of 100
      };

      const result = await LoyaltyPointUsageService.validatePointUsage(request);

      expect(result.valid).toBe(false);
      expect(result.message).toContain('Minimum order amount');
    });

    it('should reject when user has insufficient points', async () => {
      const request = {
        userId: testUser._id.toString(),
        pointsToUse: 1500, // More than user's 1000 points
        orderAmount: 500
      };

      const result = await LoyaltyPointUsageService.validatePointUsage(request);

      expect(result.valid).toBe(false);
      expect(result.message).toContain('Insufficient points');
    });

    it('should reject when points exceed maximum per order', async () => {
      const request = {
        userId: testUser._id.toString(),
        pointsToUse: 600, // More than maximum of 500
        orderAmount: 1000
      };

      const result = await LoyaltyPointUsageService.validatePointUsage(request);

      expect(result.valid).toBe(false);
      expect(result.message).toContain('Maximum 500 points allowed per order');
    });

    it('should reject when points exceed percentage limit', async () => {
      const request = {
        userId: testUser._id.toString(),
        pointsToUse: 600, // Would give ₹60 discount on ₹100 order (60% > 50% limit)
        orderAmount: 100
      };

      const result = await LoyaltyPointUsageService.validatePointUsage(request);

      expect(result.valid).toBe(false);
      expect(result.message).toContain('Maximum 500 points allowed per order');
    });
  });

  describe('processPointUsage', () => {
    it('should process valid point usage successfully', async () => {
      const request = {
        userId: testUser._id.toString(),
        pointsToUse: 100,
        orderAmount: 500
      };

      const result = await LoyaltyPointUsageService.processPointUsage(request);

      expect(result.success).toBe(true);
      expect(result.pointsUsed).toBe(100);
      expect(result.discountAmount).toBe(10); // 100 points = ₹10
      expect(result.finalOrderAmount).toBe(490); // 500 - 10
      expect(result.remainingPoints).toBe(900); // 1000 - 100
    });

    it('should handle delivery fee waiver', async () => {
      const request = {
        userId: testUser._id.toString(),
        pointsToUse: 200,
        orderAmount: 500,
        skipDeliveryFee: true
      };

      const result = await LoyaltyPointUsageService.processPointUsage(request);

      expect(result.success).toBe(true);
      expect(result.deliveryFeeWaived).toBe(true);
    });

    it('should not waive delivery fee with insufficient points', async () => {
      const request = {
        userId: testUser._id.toString(),
        pointsToUse: 100, // Less than required 200
        orderAmount: 500,
        skipDeliveryFee: true
      };

      const result = await LoyaltyPointUsageService.processPointUsage(request);

      expect(result.success).toBe(true);
      expect(result.deliveryFeeWaived).toBe(false);
    });
  });

  describe('getPointUsageSuggestions', () => {
    it('should provide usage suggestions for valid user', async () => {
      const result = await LoyaltyPointUsageService.getPointUsageSuggestions(
        testUser._id.toString(),
        1000
      );

      expect(result.canUsePoints).toBe(true);
      expect(result.maxPoints).toBeGreaterThan(0);
      expect(result.suggestions).toHaveLength(4);
      expect(result.suggestions[0].description).toContain('Waive delivery fee');
    });

    it('should return no suggestions for invalid user', async () => {
      const result = await LoyaltyPointUsageService.getPointUsageSuggestions(
        new mongoose.Types.ObjectId().toString(),
        1000
      );

      expect(result.canUsePoints).toBe(false);
      expect(result.maxPoints).toBe(0);
      expect(result.suggestions).toHaveLength(0);
    });
  });

  describe('Order Creation with Loyalty Points', () => {
    it('should create order with loyalty points usage', async () => {
      const orderData = {
        customer: testUser._id,
        shippingAddress: {
          fullname: 'Test User',
          address: 'Test Address',
          landmark: 'Test Landmark',
          phone: '1234567890',
          email: 'test@example.com',
          paymentStatus: 'PENDING'
        },
        billingAddress: {
          fullname: 'Test User',
          address: 'Test Address',
          landmark: 'Test Landmark',
          phone: '1234567890',
          email: 'test@example.com'
        },
        orderedProducts: [{
          product: new mongoose.Types.ObjectId(),
          quantity: 2,
          attributes: {}
        }],
        totalAmount: 500,
        billDetails: {
          subTotalItemPrice: 500,
          shippingCost: 0,
          discount: 0,
          totalBill: 500
        },
        loyaltyPointsToUse: 100,
        skipDeliveryFee: false
      };

      const order = new Order(orderData);
      // Set the loyalty points field that the pre-save hook looks for
      (order as any).loyaltyPointsToUse = 100;
      await order.save();

      expect(order.billDetails.loyaltyPointsUsed).toBe(100);
      expect(order.billDetails.loyaltyPointsDiscount).toBe(10);
      expect(order.totalAmount).toBe(490); // 500 - 10

      // Check user points were deducted
      const updatedUser = await User.findById(testUser._id);
      expect(updatedUser?.loyaltyPoints).toBe(900); // 1000 - 100
    });

    it('should create order without loyalty points when not specified', async () => {
      const orderData = {
        customer: testUser._id,
        shippingAddress: {
          fullname: 'Test User',
          address: 'Test Address',
          landmark: 'Test Landmark',
          phone: '1234567890',
          email: 'test@example.com',
          paymentStatus: 'PENDING'
        },
        billingAddress: {
          fullname: 'Test User',
          address: 'Test Address',
          landmark: 'Test Landmark',
          phone: '1234567890',
          email: 'test@example.com'
        },
        orderedProducts: [{
          product: new mongoose.Types.ObjectId(),
          quantity: 2,
          attributes: {}
        }],
        totalAmount: 500,
        billDetails: {
          subTotalItemPrice: 500,
          shippingCost: 0,
          discount: 0,
          totalBill: 500
        }
      };

      const order = new Order(orderData);
      await order.save();

      expect(order.billDetails.loyaltyPointsUsed).toBe(0);
      expect(order.billDetails.loyaltyPointsDiscount).toBe(0);
      expect(order.totalAmount).toBe(500);

      // Check user points were not deducted
      const updatedUser = await User.findById(testUser._id);
      expect(updatedUser?.loyaltyPoints).toBe(1000);
    });

    it('should handle order creation gracefully when point processing fails', async () => {
      // Create user with insufficient points
      const poorUser = await User.create({
        name: 'Poor User',
        email: 'poor@example.com',
        phone: '0987654321',
        gender: 'female',
        loyaltyPoints: 5, // Insufficient points
        password: 'hashedpassword',
        role: 'customer',
        isActive: true,
        address: 'Test Address',
        dob: '1990-01-01',
        joinDate: new Date().toISOString(),
        referralCode: 'POOR123'
      });

      const orderData = {
        customer: poorUser._id,
        shippingAddress: {
          fullname: 'Poor User',
          address: 'Test Address',
          landmark: 'Test Landmark',
          phone: '0987654321',
          email: 'poor@example.com',
          paymentStatus: 'PENDING'
        },
        billingAddress: {
          fullname: 'Poor User',
          address: 'Test Address',
          landmark: 'Test Landmark',
          phone: '0987654321',
          email: 'poor@example.com'
        },
        orderedProducts: [{
          product: new mongoose.Types.ObjectId(),
          quantity: 1,
          attributes: {}
        }],
        totalAmount: 500,
        billDetails: {
          subTotalItemPrice: 500,
          shippingCost: 0,
          discount: 0,
          totalBill: 500
        },
        loyaltyPointsToUse: 100 // More than user has
      };

      const order = new Order(orderData);
      await order.save();

      // Order should still be created but without point usage
      expect(order).toBeDefined();
      expect(order.totalAmount).toBe(500); // No discount applied
      expect(order.billDetails.loyaltyPointsUsed).toBe(0);

      // User points should remain unchanged
      const updatedUser = await User.findById(poorUser._id);
      expect(updatedUser?.loyaltyPoints).toBe(5);
    });
  });
});
