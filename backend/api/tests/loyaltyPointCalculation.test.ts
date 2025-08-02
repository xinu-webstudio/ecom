import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { LoyaltyPointCalculationService } from '../services/loyaltyPointCalculation.service';
import { purchaseReward } from '../models/reward.model';
import { User } from '../models/user.model';
import { Types } from 'mongoose';

describe('LoyaltyPointCalculation Integration Tests', () => {
  let testUserId: Types.ObjectId;
  let testUser: any;
  let testRewardRule: any;

  beforeEach(async () => {
    // Clear all test data
    await purchaseReward.deleteMany({});
    await User.deleteMany({});

    // Create test user
    testUser = await User.create({
      name: 'Test User',
      email: 'test@example.com',
      gender: 'male',
      loyaltyPoints: 0
    });
    testUserId = testUser._id;

    // Create test reward rule
    testRewardRule = await purchaseReward.create({
      isActive: true,
      earned: {
        point: 10,
        cash: 100
      },
      equivalence: {
        point: 100,
        cash: 10
      }
    });
  });

  afterEach(async () => {
    // Clean up after each test
    await purchaseReward.deleteMany({});
    await User.deleteMany({});
  });

  describe('calculateLoyaltyPoints', () => {
    it('should calculate loyalty points correctly for a valid order', async () => {
      const mockOrder = {
        _id: new Types.ObjectId(),
        totalAmount: 1000,
        customer: testUserId,
        orderedProducts: [],
        billDetails: {},
        orderStatus: 'delivered'
      } as any;

      const result = await LoyaltyPointCalculationService.calculateLoyaltyPoints(
        mockOrder,
        testUserId.toString()
      );

      expect(result.pointsEarned).toBe(100); // (1000/100) * 10 = 100 points
      expect(result.cashEquivalent).toBe(10); // (100/100) * 10 = 10 cash
      expect(result.rewardRule).toBeTruthy();
      expect(result.orderAmount).toBe(1000);
    });

    it('should return zero points when no active reward rule exists', async () => {
      // Deactivate the reward rule
      await purchaseReward.updateOne({ _id: testRewardRule._id }, { isActive: false });

      const mockOrder = {
        _id: new Types.ObjectId(),
        totalAmount: 1000,
        customer: testUserId,
        orderedProducts: [],
        billDetails: {},
        orderStatus: 'delivered'
      } as any;

      const result = await LoyaltyPointCalculationService.calculateLoyaltyPoints(
        mockOrder,
        testUserId.toString()
      );

      expect(result.pointsEarned).toBe(0);
      expect(result.cashEquivalent).toBe(0);
      expect(result.rewardRule).toBeNull();
      expect(result.orderAmount).toBe(1000);
    });

    it('should handle fractional points by flooring the result', async () => {
      const mockOrder = {
        _id: new Types.ObjectId(),
        totalAmount: 150,
        customer: testUserId,
        orderedProducts: [],
        billDetails: {},
        orderStatus: 'delivered'
      } as any;

      const result = await LoyaltyPointCalculationService.calculateLoyaltyPoints(
        mockOrder,
        testUserId.toString()
      );

      expect(result.pointsEarned).toBe(15); // Math.floor((150/100) * 10) = 15
    });

    it('should handle zero order amount', async () => {
      const mockOrder = {
        _id: new Types.ObjectId(),
        totalAmount: 0,
        customer: testUserId,
        orderedProducts: [],
        billDetails: {},
        orderStatus: 'delivered'
      } as any;

      const result = await LoyaltyPointCalculationService.calculateLoyaltyPoints(
        mockOrder,
        testUserId.toString()
      );

      expect(result.pointsEarned).toBe(0);
      expect(result.cashEquivalent).toBe(0);
    });
  });

  describe('awardLoyaltyPoints', () => {
    it('should award loyalty points to user', async () => {
      const initialPoints = testUser.loyaltyPoints;

      await LoyaltyPointCalculationService.awardLoyaltyPoints(
        testUserId.toString(),
        100,
        { type: 'MANUAL' as any },
        'Test point award'
      );

      const updatedUser = await User.findById(testUserId);
      expect(updatedUser?.loyaltyPoints).toBe(initialPoints + 100);
    });

    it('should not award points when points to award is zero or negative', async () => {
      const initialPoints = testUser.loyaltyPoints;

      await LoyaltyPointCalculationService.awardLoyaltyPoints(
        testUserId.toString(),
        0,
        { type: 'MANUAL' as any },
        'Zero points test'
      );
      await LoyaltyPointCalculationService.awardLoyaltyPoints(
        testUserId.toString(),
        -10,
        { type: 'MANUAL' as any },
        'Negative points test'
      );

      const updatedUser = await User.findById(testUserId);
      expect(updatedUser?.loyaltyPoints).toBe(initialPoints);
    });
  });

  describe('processOrderLoyaltyPoints', () => {
    it('should calculate and award loyalty points for an order', async () => {
      const mockOrder = {
        _id: new Types.ObjectId(),
        totalAmount: 1000,
        customer: testUserId,
        orderedProducts: [],
        billDetails: {},
        orderStatus: 'delivered'
      } as any;

      const initialPoints = testUser.loyaltyPoints;

      const result = await LoyaltyPointCalculationService.processOrderLoyaltyPoints(
        mockOrder,
        testUserId.toString()
      );

      expect(result.pointsEarned).toBe(100);

      const updatedUser = await User.findById(testUserId);
      expect(updatedUser?.loyaltyPoints).toBe(initialPoints + 100);
    });

    it('should not award points when calculation returns zero points', async () => {
      // Deactivate the reward rule
      await purchaseReward.updateOne({ _id: testRewardRule._id }, { isActive: false });

      const mockOrder = {
        _id: new Types.ObjectId(),
        totalAmount: 1000,
        customer: testUserId,
        orderedProducts: [],
        billDetails: {},
        orderStatus: 'delivered'
      } as any;

      const initialPoints = testUser.loyaltyPoints;

      const result = await LoyaltyPointCalculationService.processOrderLoyaltyPoints(
        mockOrder,
        testUserId.toString()
      );

      expect(result.pointsEarned).toBe(0);

      const updatedUser = await User.findById(testUserId);
      expect(updatedUser?.loyaltyPoints).toBe(initialPoints);
    });
  });

  describe('getUserLoyaltyPoints', () => {
    it('should return user loyalty points', async () => {
      // Update user with some loyalty points
      await User.findByIdAndUpdate(testUserId, { loyaltyPoints: 250 });

      const points = await LoyaltyPointCalculationService.getUserLoyaltyPoints(testUserId.toString());

      expect(points).toBe(250);
    });

    it('should return 0 when user has no loyalty points', async () => {
      // Ensure user has no loyalty points
      await User.findByIdAndUpdate(testUserId, { loyaltyPoints: 0 });

      const points = await LoyaltyPointCalculationService.getUserLoyaltyPoints(testUserId.toString());

      expect(points).toBe(0);
    });

    it('should return 0 when user is not found', async () => {
      const nonExistentUserId = new Types.ObjectId().toString();

      const points = await LoyaltyPointCalculationService.getUserLoyaltyPoints(nonExistentUserId);

      expect(points).toBe(0);
    });
  });

  describe('calculatePointsCashValue', () => {
    it('should calculate cash value of points correctly', async () => {
      const cashValue = await LoyaltyPointCalculationService.calculatePointsCashValue(200);

      expect(cashValue).toBe(20); // (200/100) * 10 = 20
    });

    it('should return 0 when no active reward rule exists', async () => {
      // Deactivate the reward rule
      await purchaseReward.updateOne({ _id: testRewardRule._id }, { isActive: false });

      const cashValue = await LoyaltyPointCalculationService.calculatePointsCashValue(200);

      expect(cashValue).toBe(0);
    });

    it('should return 0 for zero or negative points', async () => {
      const cashValue1 = await LoyaltyPointCalculationService.calculatePointsCashValue(0);
      const cashValue2 = await LoyaltyPointCalculationService.calculatePointsCashValue(-10);

      expect(cashValue1).toBe(0);
      expect(cashValue2).toBe(0);
    });
  });

  describe('validatePointsForRedemption', () => {
    it('should validate successful redemption when user has enough points', async () => {
      // Set user to have 300 loyalty points
      await User.findByIdAndUpdate(testUserId, { loyaltyPoints: 300 });

      const validation = await LoyaltyPointCalculationService.validatePointsForRedemption(
        testUserId.toString(),
        200
      );

      expect(validation.valid).toBe(true);
      expect(validation.currentPoints).toBe(300);
      expect(validation.message).toBeUndefined();
    });

    it('should fail validation when user has insufficient points', async () => {
      // Set user to have only 100 loyalty points
      await User.findByIdAndUpdate(testUserId, { loyaltyPoints: 100 });

      const validation = await LoyaltyPointCalculationService.validatePointsForRedemption(
        testUserId.toString(),
        200
      );

      expect(validation.valid).toBe(false);
      expect(validation.currentPoints).toBe(100);
      expect(validation.message).toBe('Insufficient points. You have 100 points but need 200');
    });

    it('should fail validation for zero or negative points to redeem', async () => {
      // Set user to have 300 loyalty points
      await User.findByIdAndUpdate(testUserId, { loyaltyPoints: 300 });

      const validation1 = await LoyaltyPointCalculationService.validatePointsForRedemption(
        testUserId.toString(),
        0
      );
      const validation2 = await LoyaltyPointCalculationService.validatePointsForRedemption(
        testUserId.toString(),
        -10
      );

      expect(validation1.valid).toBe(false);
      expect(validation1.message).toBe('Points to redeem must be greater than 0');
      expect(validation2.valid).toBe(false);
      expect(validation2.message).toBe('Points to redeem must be greater than 0');
    });
  });

  describe('redeemLoyaltyPoints', () => {
    it('should successfully redeem points when user has enough', async () => {
      // Set user to have 300 loyalty points
      await User.findByIdAndUpdate(testUserId, { loyaltyPoints: 300 });

      const result = await LoyaltyPointCalculationService.redeemLoyaltyPoints(
        testUserId.toString(),
        200,
        { type: 'REDEMPTION' as any },
        'Test point redemption'
      );

      expect(result.success).toBe(true);
      expect(result.remainingPoints).toBe(100);
      expect(result.message).toBeUndefined();

      // Verify the points were actually deducted
      const updatedUser = await User.findById(testUserId);
      expect(updatedUser?.loyaltyPoints).toBe(100);
    });

    it('should fail to redeem when user has insufficient points', async () => {
      // Set user to have only 100 loyalty points
      await User.findByIdAndUpdate(testUserId, { loyaltyPoints: 100 });

      const result = await LoyaltyPointCalculationService.redeemLoyaltyPoints(
        testUserId.toString(),
        200,
        { type: 'REDEMPTION' as any },
        'Insufficient points test'
      );

      expect(result.success).toBe(false);
      expect(result.remainingPoints).toBe(100);
      expect(result.message).toBe('Insufficient points. You have 100 points but need 200');

      // Verify the points were not deducted
      const updatedUser = await User.findById(testUserId);
      expect(updatedUser?.loyaltyPoints).toBe(100);
    });
  });
});
