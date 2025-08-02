import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { PointUsageConfig } from '../models/pointUsageConfig.model';

describe('Point Usage Configuration Model', () => {
  beforeEach(async () => {
    // Clear all mocks and data
    jest.clearAllMocks();
    await PointUsageConfig.deleteMany({});
  });

  afterEach(async () => {
    // Clean up test data
    await PointUsageConfig.deleteMany({});
  });

  describe('Configuration Creation', () => {
    it('should create a valid point usage configuration', async () => {
      const configData = {
        isEnabled: true,
        minimumPointsRequired: 10,
        maximumPointsPerOrder: 1000,
        maximumUsagePercentage: 50,
        minimumOrderAmount: 100,
        pointsToSkipDeliveryFee: 200,
        allowPartialPayment: true
      };

      const config = await PointUsageConfig.create(configData);

      expect(config.isEnabled).toBe(true);
      expect(config.minimumPointsRequired).toBe(10);
      expect(config.maximumPointsPerOrder).toBe(1000);
      expect(config.maximumUsagePercentage).toBe(50);
      expect(config.minimumOrderAmount).toBe(100);
      expect(config.pointsToSkipDeliveryFee).toBe(200);
      expect(config.allowPartialPayment).toBe(true);
    });

    it('should create configuration with default values', async () => {
      const config = await PointUsageConfig.create({});

      expect(config.isEnabled).toBe(true);
      expect(config.minimumPointsRequired).toBe(10);
      expect(config.maximumPointsPerOrder).toBe(10000);
      expect(config.maximumUsagePercentage).toBe(50);
      expect(config.minimumOrderAmount).toBe(100);
      expect(config.pointsToSkipDeliveryFee).toBe(500);
      expect(config.allowPartialPayment).toBe(true);
    });

    it('should validate minimum values', async () => {
      const invalidConfigData = {
        minimumPointsRequired: 0, // Should be at least 1
        maximumPointsPerOrder: 0, // Should be at least 1
        maximumUsagePercentage: 0, // Should be at least 1
        minimumOrderAmount: -10 // Should be at least 0
      };

      await expect(PointUsageConfig.create(invalidConfigData)).rejects.toThrow();
    });

    it('should validate maximum percentage limit', async () => {
      const invalidConfigData = {
        maximumUsagePercentage: 150 // Should be max 100
      };

      await expect(PointUsageConfig.create(invalidConfigData)).rejects.toThrow();
    });
  });

  describe('Active Configuration Management', () => {
    it('should ensure only one active configuration exists', async () => {
      // Create first active configuration
      const config1 = await PointUsageConfig.create({
        isEnabled: true,
        minimumPointsRequired: 10
      });

      // Create second active configuration
      const config2 = await PointUsageConfig.create({
        isEnabled: true,
        minimumPointsRequired: 20
      });

      // First configuration should be disabled
      const updatedConfig1 = await PointUsageConfig.findById(config1._id);
      expect(updatedConfig1?.isEnabled).toBe(false);

      // Second configuration should remain active
      const updatedConfig2 = await PointUsageConfig.findById(config2._id);
      expect(updatedConfig2?.isEnabled).toBe(true);
    });

    it('should get active configuration', async () => {
      // Create inactive configuration
      await PointUsageConfig.create({
        isEnabled: false,
        minimumPointsRequired: 10
      });

      // Create active configuration
      const activeConfig = await PointUsageConfig.create({
        isEnabled: true,
        minimumPointsRequired: 20
      });

      const retrievedConfig = await PointUsageConfig.getActiveConfig();

      expect(retrievedConfig).toBeDefined();
      expect((retrievedConfig as any)?._id.toString()).toBe((activeConfig as any)._id.toString());
      expect(retrievedConfig?.isEnabled).toBe(true);
      expect(retrievedConfig?.minimumPointsRequired).toBe(20);
    });

    it('should return null when no active configuration exists', async () => {
      // Create only inactive configurations
      await PointUsageConfig.create({
        isEnabled: false,
        minimumPointsRequired: 10
      });

      const activeConfig = await PointUsageConfig.getActiveConfig();

      expect(activeConfig).toBeNull();
    });

    it('should ensure default configuration when none exists', async () => {
      const defaultConfig = await PointUsageConfig.ensureDefaultConfig();

      expect(defaultConfig).toBeDefined();
      expect(defaultConfig.isEnabled).toBe(true);
      expect(defaultConfig.minimumPointsRequired).toBe(10);
      expect(defaultConfig.maximumPointsPerOrder).toBe(10000);
      expect(defaultConfig.maximumUsagePercentage).toBe(50);
    });

    it('should return existing configuration when one already exists', async () => {
      // Create existing configuration
      const existingConfig = await PointUsageConfig.create({
        isEnabled: true,
        minimumPointsRequired: 25
      });

      const ensuredConfig = await PointUsageConfig.ensureDefaultConfig();

      expect((ensuredConfig as any)._id.toString()).toBe((existingConfig as any)._id.toString());
      expect(ensuredConfig.minimumPointsRequired).toBe(25);
    });
  });

  describe('Configuration Updates', () => {
    it('should update configuration values', async () => {
      const config = await PointUsageConfig.create({
        isEnabled: true,
        minimumPointsRequired: 10
      });

      await PointUsageConfig.updateOne(
        { _id: config._id },
        { minimumPointsRequired: 50, maximumUsagePercentage: 75 }
      );

      const updatedConfig = await PointUsageConfig.findById(config._id);

      expect(updatedConfig?.minimumPointsRequired).toBe(50);
      expect(updatedConfig?.maximumUsagePercentage).toBe(75);
    });

    it('should handle enabling configuration when others exist', async () => {
      // Create first active configuration
      const config1 = await PointUsageConfig.create({
        isEnabled: true,
        minimumPointsRequired: 10
      });

      // Create second inactive configuration
      const config2 = await PointUsageConfig.create({
        isEnabled: false,
        minimumPointsRequired: 20
      });

      // Enable second configuration using save() to trigger pre-save hook
      const config2Doc = await PointUsageConfig.findById(config2._id);
      if (config2Doc) {
        config2Doc.isEnabled = true;
        await config2Doc.save();
      }

      // First should be disabled, second should be enabled
      const updatedConfig1 = await PointUsageConfig.findById(config1._id);
      const updatedConfig2 = await PointUsageConfig.findById(config2._id);

      expect(updatedConfig1?.isEnabled).toBe(false);
      expect(updatedConfig2?.isEnabled).toBe(true);
    });
  });
});
