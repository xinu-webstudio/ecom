import { PurchaseReturn } from '../models/purchaseReturn.model';
import { PurchaseModel } from '../models/purchase.model';
import { Product } from '../models/product.model';
import { Supplier } from '../models/supplier.model';
import { InventoryTracking } from '../models/inv-tracking.model';

describe('Purchase Return Validation', () => {
  let testSupplier: any;
  let testProduct: any;
  let testPurchase: any;

  beforeEach(async () => {
    // Create test supplier
    testSupplier = await Supplier.create({
      name: 'Test Supplier',
      email: 'test@supplier.com',
      phone: '1234567890',
      address: 'Test Address'
    });

    // Create test product
    testProduct = await Product.create({
      name: 'Test Product',
      description: 'Test Description',
      sellingPrice: 100,
      sku: 'TEST-001',
      category: '507f1f77bcf86cd799439011', // Mock ObjectId
      inventoryDetails: {
        totalStock: 100,
        remainingStock: 100,
        usedStock: 0
      },
      attributes: [
        {
          name: 'Size',
          value: 'Large',
          totalStock: 50,
          remainingStock: 50,
          usedStock: 0,
          price: 100
        },
        {
          name: 'Size',
          value: 'Medium',
          totalStock: 30,
          remainingStock: 30,
          usedStock: 0,
          price: 90
        }
      ]
    });

    // Create test purchase
    testPurchase = await PurchaseModel.create({
      billNo: 'TEST-PURCHASE-001',
      supplier: testSupplier._id,
      products: [
        {
          product: testProduct._id,
          quantity: 20,
          price: 80,
          attributes: [
            {
              name: 'Size',
              value: 'Large',
              quantity: 15,
              price: 80
            },
            {
              name: 'Size',
              value: 'Medium',
              quantity: 5,
              price: 75
            }
          ]
        }
      ],
      totalAmount: 1500,
      paid: 1500
    });
  });

  describe('Valid Purchase Return Creation', () => {
    it('should create a valid purchase return within original quantities', async () => {
      const validReturn = new PurchaseReturn({
        originalPurchase: testPurchase._id,
        supplier: testSupplier._id,
        totalRefundAmount: 400,
        products: [
          {
            product: testProduct._id,
            quantity: 5,
            price: 80,
            refundAmount: 400,
            reason: 'Valid return test'
          }
        ]
      });

      await expect(validReturn.save()).resolves.toBeDefined();
    });

    it('should create a valid attribute-based return', async () => {
      const validAttributeReturn = new PurchaseReturn({
        originalPurchase: testPurchase._id,
        supplier: testSupplier._id,
        totalRefundAmount: 240,
        products: [
          {
            product: testProduct._id,
            quantity: 0,
            price: 80,
            refundAmount: 240,
            reason: 'Valid attribute return',
            attributes: [
              {
                name: 'Size',
                value: 'Large',
                quantity: 3,
                refundAmount: 240
              }
            ]
          }
        ]
      });

      await expect(validAttributeReturn.save()).resolves.toBeDefined();
    });
  });

  describe('Invalid Purchase Return Validation', () => {
    it('should reject return with non-existent original purchase', async () => {
      const invalidReturn = new PurchaseReturn({
        originalPurchase: '507f1f77bcf86cd799439012', // Non-existent ID
        supplier: testSupplier._id,
        totalRefundAmount: 100,
        products: [
          {
            product: testProduct._id,
            quantity: 1,
            price: 80,
            refundAmount: 100
          }
        ]
      });

      await expect(invalidReturn.save()).rejects.toThrow('Original purchase not found');
    });

    it('should reject return exceeding original purchase quantity', async () => {
      const excessiveReturn = new PurchaseReturn({
        originalPurchase: testPurchase._id,
        supplier: testSupplier._id,
        totalRefundAmount: 2100,
        products: [
          {
            product: testProduct._id,
            quantity: 25, // More than the 20 originally purchased
            price: 80,
            refundAmount: 2000,
            reason: 'Excessive return test'
          }
        ]
      });

      await expect(excessiveReturn.save()).rejects.toThrow('Cannot return 25 units');
    });

    it('should reject return for product not in original purchase', async () => {
      // Create another product not in the purchase
      const otherProduct = await Product.create({
        name: 'Other Product',
        description: 'Other Description',
        sellingPrice: 50,
        sku: 'OTHER-001',
        category: '507f1f77bcf86cd799439011',
        inventoryDetails: {
          totalStock: 50,
          remainingStock: 50,
          usedStock: 0
        }
      });

      const invalidProductReturn = new PurchaseReturn({
        originalPurchase: testPurchase._id,
        supplier: testSupplier._id,
        totalRefundAmount: 100,
        products: [
          {
            product: otherProduct._id,
            quantity: 2,
            price: 50,
            refundAmount: 100,
            reason: 'Invalid product return'
          }
        ]
      });

      await expect(invalidProductReturn.save()).rejects.toThrow('Product .* not found in original purchase');
    });

    it('should reject attribute return exceeding original attribute quantity', async () => {
      const excessiveAttributeReturn = new PurchaseReturn({
        originalPurchase: testPurchase._id,
        supplier: testSupplier._id,
        totalRefundAmount: 1600,
        products: [
          {
            product: testProduct._id,
            quantity: 0,
            price: 80,
            refundAmount: 1600,
            reason: 'Excessive attribute return',
            attributes: [
              {
                name: 'Size',
                value: 'Large',
                quantity: 20, // More than the 15 originally purchased
                refundAmount: 1600
              }
            ]
          }
        ]
      });

      await expect(excessiveAttributeReturn.save()).rejects.toThrow('Cannot return 20 units of Size:Large');
    });

    it('should reject return for non-existent attribute', async () => {
      const invalidAttributeReturn = new PurchaseReturn({
        originalPurchase: testPurchase._id,
        supplier: testSupplier._id,
        totalRefundAmount: 100,
        products: [
          {
            product: testProduct._id,
            quantity: 0,
            price: 80,
            refundAmount: 100,
            reason: 'Invalid attribute return',
            attributes: [
              {
                name: 'Color',
                value: 'Red',
                quantity: 1,
                refundAmount: 100
              }
            ]
          }
        ]
      });

      await expect(invalidAttributeReturn.save()).rejects.toThrow('Attribute Color:Red not found in original purchase');
    });
  });

  describe('Cumulative Return Validation', () => {
    it('should reject cumulative returns exceeding original quantity', async () => {
      // Create first return
      const firstReturn = new PurchaseReturn({
        originalPurchase: testPurchase._id,
        supplier: testSupplier._id,
        totalRefundAmount: 800,
        products: [
          {
            product: testProduct._id,
            quantity: 10,
            price: 80,
            refundAmount: 800,
            reason: 'First return'
          }
        ]
      });
      await firstReturn.save();

      // Try to create second return that would exceed total
      const secondReturn = new PurchaseReturn({
        originalPurchase: testPurchase._id,
        supplier: testSupplier._id,
        totalRefundAmount: 880,
        products: [
          {
            product: testProduct._id,
            quantity: 11, // 10 + 11 = 21, exceeds original 20
            price: 80,
            refundAmount: 880,
            reason: 'Second return - should fail'
          }
        ]
      });

      await expect(secondReturn.save()).rejects.toThrow('Previously returned: 10');
    });

    it('should allow cumulative returns within original quantity', async () => {
      // Create first return
      const firstReturn = new PurchaseReturn({
        originalPurchase: testPurchase._id,
        supplier: testSupplier._id,
        totalRefundAmount: 400,
        products: [
          {
            product: testProduct._id,
            quantity: 5,
            price: 80,
            refundAmount: 400,
            reason: 'First return'
          }
        ]
      });
      await firstReturn.save();

      // Create second return within limits
      const secondReturn = new PurchaseReturn({
        originalPurchase: testPurchase._id,
        supplier: testSupplier._id,
        totalRefundAmount: 800,
        products: [
          {
            product: testProduct._id,
            quantity: 10, // 5 + 10 = 15, within original 20
            price: 80,
            refundAmount: 800,
            reason: 'Second return - should succeed'
          }
        ]
      });

      await expect(secondReturn.save()).resolves.toBeDefined();
    });
  });

  describe('Stock Safeguards', () => {
    it('should prevent negative stock when reducing inventory', async () => {
      // Set product stock to a low value
      testProduct.inventoryDetails.totalStock = 5;
      testProduct.inventoryDetails.remainingStock = 5;
      await testProduct.save();

      const returnWithLargeQuantity = new PurchaseReturn({
        originalPurchase: testPurchase._id,
        supplier: testSupplier._id,
        totalRefundAmount: 800,
        products: [
          {
            product: testProduct._id,
            quantity: 10, // This would make stock negative
            price: 80,
            refundAmount: 800,
            reason: 'Large return test'
          }
        ]
      });

      await returnWithLargeQuantity.save();

      // Check that stock didn't go negative
      const updatedProduct = await Product.findById(testProduct._id);
      expect(updatedProduct.inventoryDetails.totalStock).toBeGreaterThanOrEqual(0);
      expect(updatedProduct.inventoryDetails.remainingStock).toBeGreaterThanOrEqual(0);
    });
  });
});
