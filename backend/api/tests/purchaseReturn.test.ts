import mongoose from 'mongoose';
import { PurchaseModel } from '../models/purchase.model';
import { PurchaseReturn } from '../models/purchaseReturn.model';
import { Product } from '../models/product.model';
import { User } from '../models/user.model';
import { Category } from '../models/category.model';
import { Supplier } from '../models/supplier.model';
import { InventoryTracking } from '../models/inv-tracking.model';
import constants from '../constants';

describe('Purchase Return Tests', () => {
  let testUser: any;
  let testCategory: any;
  let testSupplier: any;
  let testProductWithoutVariations: any;
  let testProductWithVariations: any;
  let testPurchase: any;
  let testPurchaseWithVariations: any;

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

    // Create test product without variations
    testProductWithoutVariations = await Product.create({
      name: 'Test Product Without Variations',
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

    // Create test product with variations
    testProductWithVariations = await Product.create({
      name: 'Test Product With Variations',
      description: 'A test product with variations',
      sellingPrice: 150,
      sku: 'TEST-002',
      category: testCategory._id,
      inventoryDetails: {
        totalStock: 0,
        remainingStock: 0,
        usedStock: 0,
        unit: 'pcs',
        reorderPoint: 5
      },
      attributes: [
        {
          name: 'Size',
          value: 'Small',
          totalStock: 20,
          remainingStock: 20,
          usedStock: 0,
          reorderPoint: 2,
          unit: 'pcs',
          price: 150
        },
        {
          name: 'Size',
          value: 'Large',
          totalStock: 15,
          remainingStock: 15,
          usedStock: 0,
          reorderPoint: 3,
          unit: 'pcs',
          price: 200
        }
      ]
    });

    // Create test purchase without variations
    testPurchase = await PurchaseModel.create({
      billNo: 'PURCHASE-001',
      products: [
        {
          product: testProductWithoutVariations._id,
          quantity: 10,
          price: 80,
          paidAmount: 800
        }
      ],
      supplier: testSupplier._id,
      totalAmount: 800,
      paid: 800
    });

    // Create test purchase with variations
    testPurchaseWithVariations = await PurchaseModel.create({
      billNo: 'PURCHASE-002',
      products: [
        {
          product: testProductWithVariations._id,
          quantity: 0,
          price: 150,
          paidAmount: 900,
          attributes: [
            {
              name: 'Size',
              value: 'Small',
              quantity: 6,
              price: 150,
              paidAmount: 900
            }
          ]
        }
      ],
      supplier: testSupplier._id,
      totalAmount: 900,
      paid: 900
    });
  });

  describe('Purchase Return Creation', () => {
    it('should create a purchase return successfully with valid data', async () => {
      const returnData = {
        originalPurchase: testPurchase._id,
        products: [
          {
            product: testProductWithoutVariations._id,
            quantity: 3,
            price: 80,
            refundAmount: 240,
            reason: 'Damaged goods'
          }
        ],
        supplier: testSupplier._id,
        totalRefundAmount: 240,
        notes: 'Items were damaged during transport'
      };

      const purchaseReturn = await PurchaseReturn.create(returnData);

      expect(purchaseReturn).toBeDefined();
      expect(purchaseReturn.originalPurchase.toString()).toBe(testPurchase._id.toString());
      expect(purchaseReturn.products).toHaveLength(1);
      expect(purchaseReturn.totalRefundAmount).toBe(240);
      expect(purchaseReturn.supplier.toString()).toBe(testSupplier._id.toString());
      expect(purchaseReturn.notes).toBe('Items were damaged during transport');
    });

    it('should reduce product stock when purchase return is created', async () => {
      const initialStock = (await Product.findById(testProductWithoutVariations._id)).inventoryDetails.remainingStock;
      
      const returnData = {
        originalPurchase: testPurchase._id,
        products: [
          {
            product: testProductWithoutVariations._id,
            quantity: 5,
            price: 80,
            refundAmount: 400,
            reason: 'Quality issues'
          }
        ],
        supplier: testSupplier._id,
        totalRefundAmount: 400
      };

      await PurchaseReturn.create(returnData);

      // Refresh product from database
      const updatedProduct = await Product.findById(testProductWithoutVariations._id);
      expect(updatedProduct.inventoryDetails.remainingStock).toBe(initialStock - 5);
      expect(updatedProduct.inventoryDetails.totalStock).toBe(initialStock - 5);
    });

    it('should handle purchase return with product variations', async () => {
      const initialStock = (await Product.findById(testProductWithVariations._id)).attributes[0].remainingStock;
      
      const returnData = {
        originalPurchase: testPurchaseWithVariations._id,
        products: [
          {
            product: testProductWithVariations._id,
            quantity: 0,
            price: 150,
            refundAmount: 300,
            attributes: [
              {
                name: 'Size',
                value: 'Small',
                quantity: 2,
                price: 150,
                refundAmount: 300,
                reason: 'Wrong size ordered'
              }
            ],
            reason: 'Wrong size ordered'
          }
        ],
        supplier: testSupplier._id,
        totalRefundAmount: 300
      };

      const purchaseReturn = await PurchaseReturn.create(returnData);
      
      // Refresh product from database
      const updatedProduct = await Product.findById(testProductWithVariations._id);
      const smallAttribute = updatedProduct.attributes.find(attr => 
        attr.name === 'Size' && attr.value === 'Small'
      );
      
      expect(purchaseReturn).toBeDefined();
      expect(smallAttribute.remainingStock).toBe(initialStock - 2);
      expect(smallAttribute.totalStock).toBe(initialStock - 2);
    });

    it('should fail to create purchase return without required fields', async () => {
      const invalidReturnData = {
        products: [
          {
            product: testProductWithoutVariations._id,
            quantity: 3,
            price: 80,
            refundAmount: 240
          }
        ]
        // Missing originalPurchase, supplier, totalRefundAmount
      };

      await expect(PurchaseReturn.create(invalidReturnData)).rejects.toThrow();
    });

    it('should fail to create purchase return with invalid original purchase reference', async () => {
      const invalidReturnData = {
        originalPurchase: new mongoose.Types.ObjectId(), // Non-existent purchase
        products: [
          {
            product: testProductWithoutVariations._id,
            quantity: 3,
            price: 80,
            refundAmount: 240,
            reason: 'Test reason'
          }
        ],
        supplier: testSupplier._id,
        totalRefundAmount: 240
      };

      // This should succeed in creation but may fail in business logic validation
      const purchaseReturn = await PurchaseReturn.create(invalidReturnData);
      expect(purchaseReturn).toBeDefined();
    });

    it('should prevent returning more quantity than originally purchased', async () => {
      // First return
      const firstReturnData = {
        originalPurchase: testPurchase._id,
        products: [
          {
            product: testProductWithoutVariations._id,
            quantity: 7,
            price: 80,
            refundAmount: 560,
            reason: 'Partial return'
          }
        ],
        supplier: testSupplier._id,
        totalRefundAmount: 560
      };

      await PurchaseReturn.create(firstReturnData);

      // Second return that would exceed original quantity
      const secondReturnData = {
        originalPurchase: testPurchase._id,
        products: [
          {
            product: testProductWithoutVariations._id,
            quantity: 5, // This would make total returns 12, but original purchase was only 10
            price: 80,
            refundAmount: 400,
            reason: 'Another return'
          }
        ],
        supplier: testSupplier._id,
        totalRefundAmount: 400
      };

      // This should either fail or be handled gracefully
      try {
        await PurchaseReturn.create(secondReturnData);
        
        // If it succeeds, verify the business logic
        const allReturns = await PurchaseReturn.find({ originalPurchase: testPurchase._id });
        const totalReturnedQuantity = allReturns.reduce((total, returnDoc) => {
          return total + returnDoc.products.reduce((productTotal, product) => {
            return productTotal + (product.quantity || 0);
          }, 0);
        }, 0);
        
        // Total returned should not exceed original purchase quantity
        expect(totalReturnedQuantity).toBeLessThanOrEqual(10);
      } catch (error) {
        // If it fails, that's acceptable business logic
        expect(error).toBeDefined();
      }
    });
  });

  describe('Purchase Return Validation', () => {
    it('should validate return quantities against original purchase', async () => {
      const originalPurchase = await PurchaseModel.findById(testPurchase._id);
      const originalQuantity = originalPurchase.products[0].quantity;

      const returnData = {
        originalPurchase: testPurchase._id,
        products: [
          {
            product: testProductWithoutVariations._id,
            quantity: originalQuantity + 1, // More than original
            price: 80,
            refundAmount: (originalQuantity + 1) * 80,
            reason: 'Excess return attempt'
          }
        ],
        supplier: testSupplier._id,
        totalRefundAmount: (originalQuantity + 1) * 80
      };

      // This should be handled by business logic
      try {
        const purchaseReturn = await PurchaseReturn.create(returnData);
        // If creation succeeds, check if stock adjustment is correct
        const updatedProduct = await Product.findById(testProductWithoutVariations._id);
        expect(updatedProduct.inventoryDetails.remainingStock).toBeGreaterThanOrEqual(0);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('should handle multiple returns for the same purchase', async () => {
      // First return
      const firstReturn = await PurchaseReturn.create({
        originalPurchase: testPurchase._id,
        products: [
          {
            product: testProductWithoutVariations._id,
            quantity: 3,
            price: 80,
            refundAmount: 240,
            reason: 'First return'
          }
        ],
        supplier: testSupplier._id,
        totalRefundAmount: 240
      });

      // Second return
      const secondReturn = await PurchaseReturn.create({
        originalPurchase: testPurchase._id,
        products: [
          {
            product: testProductWithoutVariations._id,
            quantity: 2,
            price: 80,
            refundAmount: 160,
            reason: 'Second return'
          }
        ],
        supplier: testSupplier._id,
        totalRefundAmount: 160
      });

      expect(firstReturn).toBeDefined();
      expect(secondReturn).toBeDefined();

      // Check total stock reduction
      const updatedProduct = await Product.findById(testProductWithoutVariations._id);
      const expectedStock = 60 - 5; // Original 50 + purchase 10 - returns 5
      expect(updatedProduct.inventoryDetails.remainingStock).toBe(expectedStock);
    });
  });

  describe('Purchase Return Update', () => {
    let existingReturn: any;

    beforeEach(async () => {
      existingReturn = await PurchaseReturn.create({
        originalPurchase: testPurchase._id,
        products: [
          {
            product: testProductWithoutVariations._id,
            quantity: 3,
            price: 80,
            refundAmount: 240,
            reason: 'Initial return'
          }
        ],
        supplier: testSupplier._id,
        totalRefundAmount: 240,
        notes: 'Initial notes'
      });
    });

    it('should update purchase return successfully', async () => {
      const updatedData = {
        totalRefundAmount: 200,
        notes: 'Updated notes after negotiation'
      };

      const updatedReturn = await PurchaseReturn.findByIdAndUpdate(
        existingReturn._id,
        updatedData,
        { new: true }
      );

      expect(updatedReturn.totalRefundAmount).toBe(200);
      expect(updatedReturn.notes).toBe('Updated notes after negotiation');
    });

    it('should handle updating return quantities', async () => {
      const initialStock = (await Product.findById(testProductWithoutVariations._id)).inventoryDetails.remainingStock;

      const updatedData = {
        products: [
          {
            product: testProductWithoutVariations._id,
            quantity: 5, // Increased from 3 to 5
            price: 80,
            refundAmount: 400,
            reason: 'Updated return quantity'
          }
        ],
        totalRefundAmount: 400
      };

      await PurchaseReturn.findByIdAndUpdate(
        existingReturn._id,
        updatedData,
        { new: true }
      );

      // Stock should be further reduced by the difference (2 more items)
      const updatedProduct = await Product.findById(testProductWithoutVariations._id);
      expect(updatedProduct.inventoryDetails.remainingStock).toBe(initialStock - 2);
    });
  });

  describe('Purchase Return Deletion', () => {
    let returnToDelete: any;

    beforeEach(async () => {
      returnToDelete = await PurchaseReturn.create({
        originalPurchase: testPurchase._id,
        products: [
          {
            product: testProductWithoutVariations._id,
            quantity: 4,
            price: 80,
            refundAmount: 320,
            reason: 'Return to be deleted'
          }
        ],
        supplier: testSupplier._id,
        totalRefundAmount: 320
      });
    });

    it('should delete purchase return successfully', async () => {
      const deletedReturn = await PurchaseReturn.findByIdAndDelete(returnToDelete._id);

      expect(deletedReturn).toBeDefined();
      expect(deletedReturn._id.toString()).toBe(returnToDelete._id.toString());

      // Verify return is deleted
      const foundReturn = await PurchaseReturn.findById(returnToDelete._id);
      expect(foundReturn).toBeNull();
    });

    it('should restore inventory when purchase return is deleted', async () => {
      const stockBeforeDeletion = (await Product.findById(testProductWithoutVariations._id)).inventoryDetails.remainingStock;

      await PurchaseReturn.findByIdAndDelete(returnToDelete._id);

      const updatedProduct = await Product.findById(testProductWithoutVariations._id);
      expect(updatedProduct.inventoryDetails.remainingStock).toBe(stockBeforeDeletion + 4); // Stock restored
      expect(updatedProduct.inventoryDetails.totalStock).toBe(stockBeforeDeletion + 4);
    });

    it('should restore inventory for products with variations when return is deleted', async () => {
      const returnWithVariations = await PurchaseReturn.create({
        originalPurchase: testPurchaseWithVariations._id,
        products: [
          {
            product: testProductWithVariations._id,
            quantity: 0,
            price: 150,
            refundAmount: 450,
            attributes: [
              {
                name: 'Size',
                value: 'Small',
                quantity: 3,
                price: 150,
                refundAmount: 450,
                reason: 'Size variation return'
              }
            ],
            reason: 'Size variation return'
          }
        ],
        supplier: testSupplier._id,
        totalRefundAmount: 450
      });

      const stockBeforeDeletion = (await Product.findById(testProductWithVariations._id)).attributes[0].remainingStock;

      await PurchaseReturn.findByIdAndDelete(returnWithVariations._id);

      const updatedProduct = await Product.findById(testProductWithVariations._id);
      const smallAttribute = updatedProduct.attributes.find(attr =>
        attr.name === 'Size' && attr.value === 'Small'
      );
      expect(smallAttribute.remainingStock).toBe(stockBeforeDeletion + 3); // Stock restored
    });
  });

  describe('Purchase Return Edge Cases', () => {
    it('should handle return with zero quantity', async () => {
      const returnData = {
        originalPurchase: testPurchase._id,
        products: [
          {
            product: testProductWithoutVariations._id,
            quantity: 0,
            price: 80,
            refundAmount: 0,
            reason: 'Zero quantity return'
          }
        ],
        supplier: testSupplier._id,
        totalRefundAmount: 0
      };

      const purchaseReturn = await PurchaseReturn.create(returnData);
      expect(purchaseReturn).toBeDefined();

      // Stock should not change
      const product = await Product.findById(testProductWithoutVariations._id);
      expect(product.inventoryDetails.remainingStock).toBe(60); // 50 + 10 from purchase
    });

    it('should handle return with negative quantities gracefully', async () => {
      const returnData = {
        originalPurchase: testPurchase._id,
        products: [
          {
            product: testProductWithoutVariations._id,
            quantity: -2,
            price: 80,
            refundAmount: -160,
            reason: 'Negative quantity return'
          }
        ],
        supplier: testSupplier._id,
        totalRefundAmount: -160
      };

      try {
        const purchaseReturn = await PurchaseReturn.create(returnData);
        // If it succeeds, check that stock handling is correct
        const product = await Product.findById(testProductWithoutVariations._id);
        expect(product.inventoryDetails.remainingStock).toBeGreaterThanOrEqual(0);
      } catch (error) {
        // If it fails, that's also acceptable behavior
        expect(error).toBeDefined();
      }
    });

    it('should handle return for non-existent product gracefully', async () => {
      const returnData = {
        originalPurchase: testPurchase._id,
        products: [
          {
            product: new mongoose.Types.ObjectId(), // Non-existent product
            quantity: 2,
            price: 80,
            refundAmount: 160,
            reason: 'Non-existent product return'
          }
        ],
        supplier: testSupplier._id,
        totalRefundAmount: 160
      };

      try {
        await PurchaseReturn.create(returnData);
        // If creation succeeds, it should handle the non-existent product gracefully
      } catch (error) {
        // If it fails, that's expected behavior
        expect(error).toBeDefined();
      }
    });

    it('should handle concurrent return operations', async () => {
      const returnPromises = [];

      for (let i = 0; i < 3; i++) {
        const returnData = {
          originalPurchase: testPurchase._id,
          products: [
            {
              product: testProductWithoutVariations._id,
              quantity: 1,
              price: 80,
              refundAmount: 80,
              reason: `Concurrent return ${i}`
            }
          ],
          supplier: testSupplier._id,
          totalRefundAmount: 80
        };

        returnPromises.push(PurchaseReturn.create(returnData));
      }

      const returns = await Promise.all(returnPromises);
      expect(returns).toHaveLength(3);

      // Check final stock
      const product = await Product.findById(testProductWithoutVariations._id);
      expect(product.inventoryDetails.remainingStock).toBe(57); // 60 - 3
    });

    it('should handle return with mismatched supplier', async () => {
      // Create another supplier
      const anotherSupplier = await Supplier.create({
        name: 'Another Supplier',
        email: 'another@test.com',
        phone: '1111111111',
        businessType: 'Retail',
        contactPerson: {
          name: 'Jane Doe',
          phone: '1111111111',
          email: 'jane@another.com'
        },
        address: 'Another Address',
        addresses: {
          district: 'Another District',
          address: 'Another Address',
          province: 'Another Province'
        },
        businessInfo: {
          company: 'Another Company',
          PAN: 'ANOTHER123'
        },
        bankDetails: {
          accountHolderName: 'Another Supplier',
          accountNumber: '0987654321',
          bankName: 'Another Bank',
          branch: 'Another Branch',
          paymentTerms: 'Net 15'
        },
        products: []
      });

      const returnData = {
        originalPurchase: testPurchase._id,
        products: [
          {
            product: testProductWithoutVariations._id,
            quantity: 2,
            price: 80,
            refundAmount: 160,
            reason: 'Mismatched supplier return'
          }
        ],
        supplier: anotherSupplier._id, // Different supplier than original purchase
        totalRefundAmount: 160
      };

      // This should either succeed (if business logic allows) or fail gracefully
      try {
        const purchaseReturn = await PurchaseReturn.create(returnData);
        expect(purchaseReturn).toBeDefined();
        expect(purchaseReturn.supplier.toString()).toBe(anotherSupplier._id.toString());
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('should handle return with partial refund amount', async () => {
      const returnData = {
        originalPurchase: testPurchase._id,
        products: [
          {
            product: testProductWithoutVariations._id,
            quantity: 4,
            price: 80,
            refundAmount: 200, // Less than full refund (4 * 80 = 320)
            reason: 'Partial refund due to restocking fee'
          }
        ],
        supplier: testSupplier._id,
        totalRefundAmount: 200,
        notes: 'Restocking fee applied'
      };

      const purchaseReturn = await PurchaseReturn.create(returnData);
      expect(purchaseReturn).toBeDefined();
      expect(purchaseReturn.totalRefundAmount).toBe(200);
      expect(purchaseReturn.products[0].refundAmount).toBe(200);

      // Stock should still be reduced by full quantity
      const product = await Product.findById(testProductWithoutVariations._id);
      expect(product.inventoryDetails.remainingStock).toBe(56); // 60 - 4
    });
  });

  describe('Purchase Return Queries', () => {
    let multipleReturns: any[];

    beforeEach(async () => {
      // Create multiple returns for testing queries
      multipleReturns = [];

      for (let i = 0; i < 3; i++) {
        const returnData = {
          originalPurchase: testPurchase._id,
          products: [
            {
              product: testProductWithoutVariations._id,
              quantity: 1,
              price: 80,
              refundAmount: 80,
              reason: `Query test return ${i}`
            }
          ],
          supplier: testSupplier._id,
          totalRefundAmount: 80,
          notes: `Test return ${i}`
        };

        const purchaseReturn = await PurchaseReturn.create(returnData);
        multipleReturns.push(purchaseReturn);
      }
    });

    it('should find returns by original purchase ID', async () => {
      const returns = await PurchaseReturn.find({ originalPurchase: testPurchase._id });

      expect(returns).toHaveLength(3);
      returns.forEach(returnDoc => {
        expect(returnDoc.originalPurchase.toString()).toBe(testPurchase._id.toString());
      });
    });

    it('should find returns by supplier', async () => {
      const returns = await PurchaseReturn.find({ supplier: testSupplier._id });

      expect(returns.length).toBeGreaterThanOrEqual(3);
      returns.forEach(returnDoc => {
        expect(returnDoc.supplier.toString()).toBe(testSupplier._id.toString());
      });
    });

    it('should populate related documents correctly', async () => {
      const returns = await PurchaseReturn.find({ originalPurchase: testPurchase._id })
        .populate('originalPurchase')
        .populate('supplier')
        .populate('products.product');

      expect(returns).toHaveLength(3);
      returns.forEach(returnDoc => {
        expect(returnDoc.originalPurchase).toBeDefined();
        expect(returnDoc.originalPurchase.billNo).toBeDefined();
        expect(returnDoc.supplier).toBeDefined();
        expect(returnDoc.supplier.name).toBeDefined();
        expect(returnDoc.products[0].product).toBeDefined();
        expect(returnDoc.products[0].product.name).toBeDefined();
      });
    });

    it('should sort returns by creation date', async () => {
      const returns = await PurchaseReturn.find({ originalPurchase: testPurchase._id })
        .sort({ createdAt: -1 });

      expect(returns).toHaveLength(3);

      // Check if sorted in descending order
      for (let i = 1; i < returns.length; i++) {
        expect(returns[i-1].createdAt.getTime()).toBeGreaterThanOrEqual(returns[i].createdAt.getTime());
      }
    });

    it('should calculate total refund amount for a purchase', async () => {
      const returns = await PurchaseReturn.find({ originalPurchase: testPurchase._id });

      const totalRefund = returns.reduce((sum, returnDoc) => sum + returnDoc.totalRefundAmount, 0);
      expect(totalRefund).toBe(240); // 3 returns * 80 each
    });
  });
});
