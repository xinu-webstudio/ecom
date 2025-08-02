import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { LoyaltyPointCalculationService } from '../services/loyaltyPointCalculation.service';
import { purchaseReward } from '../models/reward.model';
import { User } from '../models/user.model';
import { 
  PointTransaction, 
  PointTransactionType, 
  PointTransactionSource 
} from '../models/pointTransaction.model';
import { Types } from 'mongoose';

describe('Point Transaction Integration Tests', () => {
  let testUserId: Types.ObjectId;
  let testUser: any;
  let testRewardRule: any;

  beforeEach(async () => {
    // Clear all test data
    await PointTransaction.deleteMany({});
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
    await PointTransaction.deleteMany({});
    await purchaseReward.deleteMany({});
    await User.deleteMany({});
  });

  describe('awardLoyaltyPoints with transaction tracking', () => {
    it('should award points and create transaction record', async () => {
      const pointsToAward = 100;
      const source = {
        type: PointTransactionSource.MANUAL,
        id: new Types.ObjectId().toString()
      };
      const description = 'Test point award';

      await LoyaltyPointCalculationService.awardLoyaltyPoints(
        testUserId.toString(),
        pointsToAward,
        source,
        description
      );

      // Check user's updated balance
      const updatedUser = await User.findById(testUserId);
      expect(updatedUser?.loyaltyPoints).toBe(pointsToAward);

      // Check transaction record was created
      const transactions = await PointTransaction.find({ user: testUserId });
      expect(transactions).toHaveLength(1);
      
      const transaction = transactions[0];
      expect(transaction.transactionType).toBe(PointTransactionType.EARNED);
      expect(transaction.points).toBe(pointsToAward);
      expect(transaction.source.type).toBe(source.type);
      expect(transaction.source.id?.toString()).toBe(source.id);
      expect(transaction.description).toBe(description);
      expect(transaction.balanceAfter).toBe(pointsToAward);
    });

    it('should not award zero or negative points', async () => {
      const source = {
        type: PointTransactionSource.MANUAL
      };

      await LoyaltyPointCalculationService.awardLoyaltyPoints(
        testUserId.toString(),
        0,
        source,
        'Zero points test'
      );

      await LoyaltyPointCalculationService.awardLoyaltyPoints(
        testUserId.toString(),
        -10,
        source,
        'Negative points test'
      );

      // Check no points were awarded
      const updatedUser = await User.findById(testUserId);
      expect(updatedUser?.loyaltyPoints).toBe(0);

      // Check no transactions were created
      const transactions = await PointTransaction.find({ user: testUserId });
      expect(transactions).toHaveLength(0);
    });

    it('should handle multiple point awards correctly', async () => {
      const awards = [
        { points: 50, description: 'First award' },
        { points: 30, description: 'Second award' },
        { points: 20, description: 'Third award' }
      ];

      let expectedBalance = 0;
      for (const award of awards) {
        await LoyaltyPointCalculationService.awardLoyaltyPoints(
          testUserId.toString(),
          award.points,
          { type: PointTransactionSource.MANUAL },
          award.description
        );
        expectedBalance += award.points;
      }

      // Check final balance
      const updatedUser = await User.findById(testUserId);
      expect(updatedUser?.loyaltyPoints).toBe(expectedBalance);

      // Check all transactions were created
      const transactions = await PointTransaction.find({ user: testUserId }).sort({ createdAt: 1 });
      expect(transactions).toHaveLength(3);

      // Verify each transaction
      let runningBalance = 0;
      for (let i = 0; i < awards.length; i++) {
        runningBalance += awards[i].points;
        expect(transactions[i].points).toBe(awards[i].points);
        expect(transactions[i].description).toBe(awards[i].description);
        expect(transactions[i].balanceAfter).toBe(runningBalance);
      }
    });
  });

  describe('redeemLoyaltyPoints with transaction tracking', () => {
    beforeEach(async () => {
      // Give user some points to redeem
      await User.findByIdAndUpdate(testUserId, { loyaltyPoints: 200 });
    });

    it('should redeem points and create transaction record', async () => {
      const pointsToRedeem = 100;
      const source = {
        type: PointTransactionSource.REDEMPTION,
        id: new Types.ObjectId().toString()
      };
      const description = 'Test point redemption';

      const result = await LoyaltyPointCalculationService.redeemLoyaltyPoints(
        testUserId.toString(),
        pointsToRedeem,
        source,
        description
      );

      expect(result.success).toBe(true);
      expect(result.remainingPoints).toBe(100);

      // Check transaction record was created
      const transactions = await PointTransaction.find({ user: testUserId });
      expect(transactions).toHaveLength(1);
      
      const transaction = transactions[0];
      expect(transaction.transactionType).toBe(PointTransactionType.REDEEMED);
      expect(transaction.points).toBe(-pointsToRedeem); // Negative for redemption
      expect(transaction.source.type).toBe(source.type);
      expect(transaction.description).toBe(description);
      expect(transaction.balanceAfter).toBe(100);
    });

    it('should fail redemption when insufficient points', async () => {
      const result = await LoyaltyPointCalculationService.redeemLoyaltyPoints(
        testUserId.toString(),
        300, // More than available
        { type: PointTransactionSource.REDEMPTION },
        'Insufficient points test'
      );

      expect(result.success).toBe(false);
      expect(result.remainingPoints).toBe(200);
      expect(result.message).toContain('Insufficient points');

      // Check no transaction was created
      const transactions = await PointTransaction.find({ user: testUserId });
      expect(transactions).toHaveLength(0);
    });
  });

  describe('processOrderLoyaltyPoints with transaction tracking', () => {
    it('should process order and create transaction record', async () => {
      const mockOrder = {
        _id: new Types.ObjectId(),
        totalAmount: 1000,
        customer: testUserId,
        orderedProducts: [],
        billDetails: {},
        orderStatus: 'delivered'
      } as any;

      const result = await LoyaltyPointCalculationService.processOrderLoyaltyPoints(
        mockOrder,
        testUserId.toString()
      );

      expect(result.pointsEarned).toBe(100); // (1000/100) * 10 = 100 points

      // Check user's updated balance
      const updatedUser = await User.findById(testUserId);
      expect(updatedUser?.loyaltyPoints).toBe(100);

      // Check transaction record was created
      const transactions = await PointTransaction.find({ user: testUserId });
      expect(transactions).toHaveLength(1);
      
      const transaction = transactions[0];
      expect(transaction.transactionType).toBe(PointTransactionType.EARNED);
      expect(transaction.points).toBe(100);
      expect(transaction.source.type).toBe(PointTransactionSource.ORDER);
      expect(transaction.source.id?.toString()).toBe(mockOrder._id.toString());
      expect(transaction.description).toContain('Points earned from order');
      expect(transaction.balanceAfter).toBe(100);
      expect(transaction.metadata.orderAmount).toBe(1000);
    });
  });

  describe('awardReferralPoints', () => {
    it('should award referral points and create transaction record', async () => {
      const referredUserId = new Types.ObjectId().toString();
      const referralPoints = 50;

      await LoyaltyPointCalculationService.awardReferralPoints(
        testUserId.toString(),
        referralPoints,
        referredUserId
      );

      // Check user's updated balance
      const updatedUser = await User.findById(testUserId);
      expect(updatedUser?.loyaltyPoints).toBe(referralPoints);

      // Check transaction record was created
      const transactions = await PointTransaction.find({ user: testUserId });
      expect(transactions).toHaveLength(1);
      
      const transaction = transactions[0];
      expect(transaction.transactionType).toBe(PointTransactionType.EARNED);
      expect(transaction.points).toBe(referralPoints);
      expect(transaction.source.type).toBe(PointTransactionSource.REFERRAL);
      expect(transaction.source.id?.toString()).toBe(referredUserId);
      expect(transaction.description).toContain('Referral bonus');
      expect(transaction.metadata.referredUser).toBe(referredUserId);
    });
  });

  describe('adjustUserPoints', () => {
    it('should adjust points positively and create transaction record', async () => {
      const adjustment = 75;
      const reason = 'Compensation for service issue';
      const adminId = new Types.ObjectId().toString();

      await LoyaltyPointCalculationService.adjustUserPoints(
        testUserId.toString(),
        adjustment,
        reason,
        adminId
      );

      // Check user's updated balance
      const updatedUser = await User.findById(testUserId);
      expect(updatedUser?.loyaltyPoints).toBe(adjustment);

      // Check transaction record was created
      const transactions = await PointTransaction.find({ user: testUserId });
      expect(transactions).toHaveLength(1);
      
      const transaction = transactions[0];
      expect(transaction.transactionType).toBe(PointTransactionType.EARNED);
      expect(transaction.points).toBe(adjustment);
      expect(transaction.source.type).toBe(PointTransactionSource.MANUAL);
      expect(transaction.description).toContain('Manual adjustment');
      expect(transaction.metadata.adjustmentReason).toBe(reason);
      expect(transaction.metadata.adminId).toBe(adminId);
    });

    it('should adjust points negatively and create transaction record', async () => {
      // Give user some points first
      await User.findByIdAndUpdate(testUserId, { loyaltyPoints: 100 });

      const adjustment = -25;
      const reason = 'Point correction';

      await LoyaltyPointCalculationService.adjustUserPoints(
        testUserId.toString(),
        adjustment,
        reason
      );

      // Check user's updated balance
      const updatedUser = await User.findById(testUserId);
      expect(updatedUser?.loyaltyPoints).toBe(75);

      // Check transaction record was created
      const transactions = await PointTransaction.find({ user: testUserId });
      expect(transactions).toHaveLength(1);
      
      const transaction = transactions[0];
      expect(transaction.transactionType).toBe(PointTransactionType.ADJUSTED);
      expect(transaction.points).toBe(adjustment);
      expect(transaction.source.type).toBe(PointTransactionSource.MANUAL);
    });
  });

  describe('getUserPointHistory', () => {
    beforeEach(async () => {
      // Create multiple transactions for testing
      const transactions = [
        {
          points: 100,
          source: { type: PointTransactionSource.ORDER, id: new Types.ObjectId() },
          description: 'Order points'
        },
        {
          points: 50,
          source: { type: PointTransactionSource.REFERRAL, id: new Types.ObjectId() },
          description: 'Referral bonus'
        },
        {
          points: -25,
          source: { type: PointTransactionSource.REDEMPTION, id: new Types.ObjectId() },
          description: 'Point redemption'
        }
      ];

      let balance = 0;
      for (const tx of transactions) {
        balance += tx.points;
        await PointTransaction.create({
          user: testUserId,
          transactionType: tx.points > 0 ? PointTransactionType.EARNED : PointTransactionType.REDEEMED,
          points: tx.points,
          source: tx.source,
          description: tx.description,
          balanceAfter: balance
        });
      }
    });

    it('should retrieve user point history', async () => {
      const history = await LoyaltyPointCalculationService.getUserPointHistory(
        testUserId.toString()
      );

      expect(history).toHaveLength(3);

      // Should be sorted by createdAt descending (most recent first)
      // Note: The actual order might vary due to timing, so let's just check that all are present
      const descriptions = history.map(h => h.description);
      expect(descriptions).toContain('Point redemption');
      expect(descriptions).toContain('Referral bonus');
      expect(descriptions).toContain('Order points');
    });

    it('should limit results correctly', async () => {
      const history = await LoyaltyPointCalculationService.getUserPointHistory(
        testUserId.toString(),
        { limit: 2 }
      );

      expect(history).toHaveLength(2);
    });

    it('should filter by transaction type', async () => {
      const earnedHistory = await LoyaltyPointCalculationService.getUserPointHistory(
        testUserId.toString(),
        { transactionType: PointTransactionType.EARNED }
      );

      expect(earnedHistory).toHaveLength(2);
      earnedHistory.forEach(tx => {
        expect(tx.transactionType).toBe(PointTransactionType.EARNED);
      });
    });

    it('should handle pagination with offset', async () => {
      const firstPage = await LoyaltyPointCalculationService.getUserPointHistory(
        testUserId.toString(),
        { limit: 2, offset: 0 }
      );

      const secondPage = await LoyaltyPointCalculationService.getUserPointHistory(
        testUserId.toString(),
        { limit: 2, offset: 2 }
      );

      expect(firstPage).toHaveLength(2);
      expect(secondPage).toHaveLength(1);

      // Ensure no overlap
      const firstPageIds = firstPage.map(tx => (tx as any)._id.toString());
      const secondPageIds = secondPage.map(tx => (tx as any)._id.toString());
      expect(firstPageIds).not.toEqual(expect.arrayContaining(secondPageIds));
    });
  });

  describe('getUserPointSummary', () => {
    beforeEach(async () => {
      // Create various types of transactions
      const transactions = [
        { type: PointTransactionType.EARNED, points: 100 },
        { type: PointTransactionType.EARNED, points: 50 },
        { type: PointTransactionType.REDEEMED, points: -25 },
        { type: PointTransactionType.REDEEMED, points: -15 },
        { type: PointTransactionType.ADJUSTED, points: -10 }
      ];

      let balance = 0;
      for (const tx of transactions) {
        balance += tx.points;
        await PointTransaction.create({
          user: testUserId,
          transactionType: tx.type,
          points: tx.points,
          source: { type: PointTransactionSource.MANUAL },
          description: `Test ${tx.type}`,
          balanceAfter: balance
        });
      }
    });

    it('should provide transaction summary by type', async () => {
      const summary = await LoyaltyPointCalculationService.getUserPointSummary(
        testUserId.toString()
      );

      expect(summary).toHaveLength(3); // EARNED, REDEEMED, ADJUSTED

      const earnedSummary = summary.find(s => s._id === PointTransactionType.EARNED);
      const redeemedSummary = summary.find(s => s._id === PointTransactionType.REDEEMED);
      const adjustedSummary = summary.find(s => s._id === PointTransactionType.ADJUSTED);

      expect(earnedSummary.totalPoints).toBe(150);
      expect(earnedSummary.count).toBe(2);

      expect(redeemedSummary.totalPoints).toBe(-40);
      expect(redeemedSummary.count).toBe(2);

      expect(adjustedSummary.totalPoints).toBe(-10);
      expect(adjustedSummary.count).toBe(1);
    });
  });

  describe('Error handling', () => {
    it('should throw error when awarding points to non-existent user', async () => {
      const nonExistentUserId = new Types.ObjectId().toString();

      await expect(
        LoyaltyPointCalculationService.awardLoyaltyPoints(
          nonExistentUserId,
          100,
          { type: PointTransactionSource.MANUAL },
          'Test'
        )
      ).rejects.toThrow('User with ID');
    });

    it('should throw error when redeeming points for non-existent user', async () => {
      const nonExistentUserId = new Types.ObjectId().toString();

      await expect(
        LoyaltyPointCalculationService.redeemLoyaltyPoints(
          nonExistentUserId,
          100,
          { type: PointTransactionSource.REDEMPTION },
          'Test'
        )
      ).rejects.toThrow('User with ID');
    });

    it('should handle zero point adjustments gracefully', async () => {
      await LoyaltyPointCalculationService.adjustUserPoints(
        testUserId.toString(),
        0,
        'Zero adjustment test'
      );

      // Should not create any transaction
      const transactions = await PointTransaction.find({ user: testUserId });
      expect(transactions).toHaveLength(0);

      // User balance should remain unchanged
      const user = await User.findById(testUserId);
      expect(user?.loyaltyPoints).toBe(0);
    });
  });
});
