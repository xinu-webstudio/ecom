import mongoose from 'mongoose';
import { PurchaseModel } from '../models/purchase.model';
import { PurchaseReturn } from '../models/purchaseReturn.model';
import { Product } from '../models/product.model';
import { User } from '../models/user.model';
import { Category } from '../models/category.model';
import { Supplier } from '../models/supplier.model';
import purchaseResolvers from '../graphql/purchase/resolver';
import purchaseReturnResolvers from '../graphql/purchase-return/resolver';

describe('Purchase GraphQL Resolvers Tests', () => {
  let testUser: any;
  let testCategory: any;
  let testSupplier: any;
  let testProduct: any;
  let testPurchase: any;
  let testPurchaseReturn: any;

  beforeEach(async () => {
    // Create test user
    testUser = await User.create({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      phone: '1234567890',
      role: 'admin',
      gender: 'male'
    });

    // Create test category
    testCategory = await Category.create({
      name: 'Test Category',
      isActive: true
    });

    // Create test supplier
    testSupplier = await Supplier.create({
      name: 'Test Supplier',
      email: 'supplier@test.com',
      phone: '9876543210',
      businessType: 'Wholesale',
      contactPerson: {
        name: 'John Doe',
        phone: '9876543210',
        email: 'john@supplier.com'
      },
      address: 'Test Address',
      addresses: {
        district: 'Test District',
        address: 'Test Address',
        province: 'Test Province'
      },
      businessInfo: {
        company: 'Test Company',
        PAN: 'TEST123456'
      },
      bankDetails: {
        accountHolderName: 'Test Supplier',
        accountNumber: '1234567890',
        bankName: 'Test Bank',
        branch: 'Test Branch',
        paymentTerms: 'Net 30'
      },
      products: []
    });

    // Create test product
    testProduct = await Product.create({
      name: 'Test Product',
      description: 'A test product',
      sellingPrice: 100,
      sku: 'TEST-001',
      category: testCategory._id,
      inventoryDetails: {
        totalStock: 50,
        remainingStock: 50,
        usedStock: 0,
        unit: 'pcs',
        reorderPoint: 5
      },
      attributes: []
    });

    // Create test purchase
    testPurchase = await PurchaseModel.create({
      billNo: 'GRAPHQL-001',
      products: [
        {
          product: testProduct._id,
          quantity: 10,
          price: 80,
          paidAmount: 800
        }
      ],
      supplier: testSupplier._id,
      totalAmount: 800,
      paid: 800
    });

    // Create test purchase return
    testPurchaseReturn = await PurchaseReturn.create({
      originalPurchase: testPurchase._id,
      products: [
        {
          product: testProduct._id,
          quantity: 2,
          price: 80,
          refundAmount: 160,
          reason: 'Damaged goods'
        }
      ],
      supplier: testSupplier._id,
      totalRefundAmount: 160,
      notes: 'Test return'
    });
  });

  describe('Purchase Query Resolvers', () => {
    describe('getPurchase', () => {
      it('should fetch a single purchase by ID', async () => {
        const result = await purchaseResolvers.Query.getPurchase(
          null,
          { id: testPurchase._id.toString() }
        );

        expect(result).toBeDefined();
        expect(result._id.toString()).toBe(testPurchase._id.toString());
        expect(result.billNo).toBe('GRAPHQL-001');
        expect(result.totalAmount).toBe(800);
        expect(result.paid).toBe(800);
      });

      it('should populate product and supplier information', async () => {
        const result = await purchaseResolvers.Query.getPurchase(
          null,
          { id: testPurchase._id.toString() }
        );

        expect(result.products).toHaveLength(1);
        expect(result.products[0].product).toBeDefined();
        expect(result.products[0].product.name).toBe('Test Product');
        expect(result.supplier).toBeDefined();
        expect(result.supplier.name).toBe('Test Supplier');
      });

      it('should throw error for non-existent purchase', async () => {
        const nonExistentId = new mongoose.Types.ObjectId().toString();
        
        await expect(
          purchaseResolvers.Query.getPurchase(null, { id: nonExistentId })
        ).rejects.toThrow('Purchase not found');
      });

      it('should throw error for invalid purchase ID format', async () => {
        await expect(
          purchaseResolvers.Query.getPurchase(null, { id: 'invalid-id' })
        ).rejects.toThrow();
      });
    });

    describe('getAllPurchases', () => {
      beforeEach(async () => {
        // Create additional purchases for testing
        await PurchaseModel.create({
          billNo: 'GRAPHQL-002',
          products: [
            {
              product: testProduct._id,
              quantity: 5,
              price: 85,
              paidAmount: 425
            }
          ],
          supplier: testSupplier._id,
          totalAmount: 425,
          paid: 425
        });

        await PurchaseModel.create({
          billNo: 'GRAPHQL-003',
          products: [
            {
              product: testProduct._id,
              quantity: 8,
              price: 75,
              paidAmount: 600
            }
          ],
          supplier: testSupplier._id,
          totalAmount: 600,
          paid: 600
        });
      });

      it('should fetch all purchases', async () => {
        const result = await purchaseResolvers.Query.getAllPurchases();

        expect(result).toBeDefined();
        expect(Array.isArray(result)).toBe(true);
        expect(result.length).toBeGreaterThanOrEqual(3);
      });

      it('should return purchases sorted by creation date (newest first)', async () => {
        const result = await purchaseResolvers.Query.getAllPurchases();

        expect(result.length).toBeGreaterThanOrEqual(2);
        
        // Check if sorted in descending order by createdAt
        for (let i = 1; i < result.length; i++) {
          const prevDate = new Date(result[i-1].createdAt);
          const currDate = new Date(result[i].createdAt);
          expect(prevDate.getTime()).toBeGreaterThanOrEqual(currDate.getTime());
        }
      });

      it('should populate product and supplier information for all purchases', async () => {
        const result = await purchaseResolvers.Query.getAllPurchases();

        result.forEach(purchase => {
          expect(purchase.products).toBeDefined();
          expect(purchase.products.length).toBeGreaterThan(0);
          expect(purchase.products[0].product).toBeDefined();
          expect(purchase.products[0].product.name).toBeDefined();
          expect(purchase.supplier).toBeDefined();
          expect(purchase.supplier.name).toBeDefined();
        });
      });

      it('should handle empty purchase list', async () => {
        // Clear all purchases
        await PurchaseModel.deleteMany({});

        await expect(
          purchaseResolvers.Query.getAllPurchases()
        ).rejects.toThrow('Purchase not found');
      });
    });
  });

  describe('Purchase Return Query Resolvers', () => {
    describe('purchaseReturn', () => {
      it('should fetch a single purchase return by ID', async () => {
        const result = await purchaseReturnResolvers.Query.purchaseReturn(
          null,
          { id: testPurchaseReturn._id.toString() }
        );

        expect(result).toBeDefined();
        expect(result._id.toString()).toBe(testPurchaseReturn._id.toString());
        expect(result.totalRefundAmount).toBe(160);
        expect(result.notes).toBe('Test return');
      });

      it('should populate related documents', async () => {
        const result = await purchaseReturnResolvers.Query.purchaseReturn(
          null,
          { id: testPurchaseReturn._id.toString() }
        );

        expect(result.originalPurchase).toBeDefined();
        expect(result.originalPurchase.billNo).toBe('GRAPHQL-001');
        expect(result.supplier).toBeDefined();
        expect(result.supplier.name).toBe('Test Supplier');
        expect(result.products).toHaveLength(1);
        expect(result.products[0].product).toBeDefined();
        expect(result.products[0].product.name).toBe('Test Product');
      });

      it('should return null for non-existent purchase return', async () => {
        const nonExistentId = new mongoose.Types.ObjectId().toString();
        
        const result = await purchaseReturnResolvers.Query.purchaseReturn(
          null,
          { id: nonExistentId }
        );

        expect(result).toBeNull();
      });
    });

    describe('purchaseReturns', () => {
      beforeEach(async () => {
        // Create additional purchase returns for testing
        for (let i = 0; i < 5; i++) {
          await PurchaseReturn.create({
            originalPurchase: testPurchase._id,
            products: [
              {
                product: testProduct._id,
                quantity: 1,
                price: 80,
                refundAmount: 80,
                reason: `Test return ${i}`
              }
            ],
            supplier: testSupplier._id,
            totalRefundAmount: 80,
            notes: `Additional test return ${i}`
          });
        }
      });

      it('should fetch purchase returns with default pagination', async () => {
        const result = await purchaseReturnResolvers.Query.purchaseReturns(
          null,
          {}
        );

        expect(result).toBeDefined();
        expect(Array.isArray(result)).toBe(true);
        expect(result.length).toBeLessThanOrEqual(10); // Default limit
      });

      it('should respect limit parameter', async () => {
        const result = await purchaseReturnResolvers.Query.purchaseReturns(
          null,
          { limit: 3 }
        );

        expect(result).toBeDefined();
        expect(result.length).toBeLessThanOrEqual(3);
      });

      it('should respect offset parameter', async () => {
        const firstBatch = await purchaseReturnResolvers.Query.purchaseReturns(
          null,
          { limit: 2, offset: 0 }
        );

        const secondBatch = await purchaseReturnResolvers.Query.purchaseReturns(
          null,
          { limit: 2, offset: 2 }
        );

        expect(firstBatch).toHaveLength(2);
        expect(secondBatch).toHaveLength(2);
        
        // Ensure different results
        expect(firstBatch[0]._id.toString()).not.toBe(secondBatch[0]._id.toString());
      });

      it('should return results sorted by creation date (newest first)', async () => {
        const result = await purchaseReturnResolvers.Query.purchaseReturns(
          null,
          { limit: 5 }
        );

        expect(result.length).toBeGreaterThanOrEqual(2);
        
        // Check if sorted in descending order by createdAt
        for (let i = 1; i < result.length; i++) {
          const prevDate = new Date(result[i-1].createdAt);
          const currDate = new Date(result[i].createdAt);
          expect(prevDate.getTime()).toBeGreaterThanOrEqual(currDate.getTime());
        }
      });

      it('should populate all related documents', async () => {
        const result = await purchaseReturnResolvers.Query.purchaseReturns(
          null,
          { limit: 3 }
        );

        result.forEach(purchaseReturn => {
          expect(purchaseReturn.originalPurchase).toBeDefined();
          expect(purchaseReturn.supplier).toBeDefined();
          expect(purchaseReturn.products).toBeDefined();
          expect(purchaseReturn.products.length).toBeGreaterThan(0);
          expect(purchaseReturn.products[0].product).toBeDefined();
        });
      });
    });

    describe('purchaseReturnsByPurchaseId', () => {
      beforeEach(async () => {
        // Create multiple returns for the same purchase
        for (let i = 0; i < 3; i++) {
          await PurchaseReturn.create({
            originalPurchase: testPurchase._id,
            products: [
              {
                product: testProduct._id,
                quantity: 1,
                price: 80,
                refundAmount: 80,
                reason: `Purchase-specific return ${i}`
              }
            ],
            supplier: testSupplier._id,
            totalRefundAmount: 80
          });
        }
      });

      it('should fetch returns for specific purchase', async () => {
        const result = await purchaseReturnResolvers.Query.purchaseReturnsByPurchaseId(
          null,
          { purchaseId: testPurchase._id.toString() }
        );

        expect(result).toBeDefined();
        expect(Array.isArray(result)).toBe(true);
        expect(result.length).toBeGreaterThanOrEqual(4); // Original + 3 new ones

        result.forEach(purchaseReturn => {
          expect(purchaseReturn.originalPurchase._id.toString()).toBe(testPurchase._id.toString());
        });
      });

      it('should return empty array for purchase with no returns', async () => {
        // Create a new purchase with no returns
        const newPurchase = await PurchaseModel.create({
          billNo: 'NO-RETURNS-001',
          products: [
            {
              product: testProduct._id,
              quantity: 5,
              price: 80,
              paidAmount: 400
            }
          ],
          supplier: testSupplier._id,
          totalAmount: 400,
          paid: 400
        });

        const result = await purchaseReturnResolvers.Query.purchaseReturnsByPurchaseId(
          null,
          { purchaseId: newPurchase._id.toString() }
        );

        expect(result).toBeDefined();
        expect(Array.isArray(result)).toBe(true);
        expect(result.length).toBe(0);
      });

      it('should handle non-existent purchase ID', async () => {
        const nonExistentId = new mongoose.Types.ObjectId().toString();
        
        const result = await purchaseReturnResolvers.Query.purchaseReturnsByPurchaseId(
          null,
          { purchaseId: nonExistentId }
        );

        expect(result).toBeDefined();
        expect(Array.isArray(result)).toBe(true);
        expect(result.length).toBe(0);
      });

      it('should populate all related documents', async () => {
        const result = await purchaseReturnResolvers.Query.purchaseReturnsByPurchaseId(
          null,
          { purchaseId: testPurchase._id.toString() }
        );

        result.forEach(purchaseReturn => {
          expect(purchaseReturn.originalPurchase).toBeDefined();
          expect(purchaseReturn.supplier).toBeDefined();
          expect(purchaseReturn.products).toBeDefined();
          expect(purchaseReturn.products.length).toBeGreaterThan(0);
          expect(purchaseReturn.products[0].product).toBeDefined();
        });
      });

      it('should sort results by creation date (newest first)', async () => {
        const result = await purchaseReturnResolvers.Query.purchaseReturnsByPurchaseId(
          null,
          { purchaseId: testPurchase._id.toString() }
        );

        expect(result.length).toBeGreaterThanOrEqual(2);
        
        // Check if sorted in descending order by createdAt
        for (let i = 1; i < result.length; i++) {
          const prevDate = new Date(result[i-1].createdAt);
          const currDate = new Date(result[i].createdAt);
          expect(prevDate.getTime()).toBeGreaterThanOrEqual(currDate.getTime());
        }
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle database connection errors gracefully', async () => {
      // Temporarily close the connection
      await mongoose.connection.close();

      await expect(
        purchaseResolvers.Query.getAllPurchases()
      ).rejects.toThrow();

      // Reconnect for other tests
      await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/test');
    });

    it('should handle malformed ObjectId gracefully', async () => {
      await expect(
        purchaseResolvers.Query.getPurchase(null, { id: 'not-an-objectid' })
      ).rejects.toThrow();
    });

    it('should handle null/undefined parameters', async () => {
      await expect(
        purchaseResolvers.Query.getPurchase(null, { id: null })
      ).rejects.toThrow();

      await expect(
        purchaseReturnResolvers.Query.purchaseReturn(null, { id: undefined })
      ).rejects.toThrow();
    });
  });
});
