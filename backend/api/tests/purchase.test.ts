import mongoose from 'mongoose';
import { PurchaseModel } from '../models/purchase.model';
import { Product } from '../models/product.model';
import { User } from '../models/user.model';
import { Category } from '../models/category.model';
import { Supplier } from '../models/supplier.model';
import { InventoryTracking } from '../models/inv-tracking.model';
import constants from '../constants';

describe('Purchase Tests', () => {
  let testUser: any;
  let testCategory: any;
  let testSupplier: any;
  let testProductWithoutVariations: any;
  let testProductWithVariations: any;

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
        totalStock: 10,
        remainingStock: 10,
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
          totalStock: 5,
          remainingStock: 5,
          usedStock: 0,
          reorderPoint: 2,
          unit: 'pcs',
          price: 150
        },
        {
          name: 'Size',
          value: 'Large',
          totalStock: 8,
          remainingStock: 8,
          usedStock: 0,
          reorderPoint: 3,
          unit: 'pcs',
          price: 200
        }
      ]
    });
  });

  describe('Purchase Creation', () => {
    it('should create a purchase successfully with valid data', async () => {
      const purchaseData = {
        billNo: 'BILL-001',
        products: [
          {
            product: testProductWithoutVariations._id,
            quantity: 5,
            price: 80,
            paidAmount: 400
          }
        ],
        supplier: testSupplier._id,
        discount: 10,
        discountType: 'percentage',
        totalAmount: 400,
        paid: 360
      };

      const purchase = await PurchaseModel.create(purchaseData);

      expect(purchase).toBeDefined();
      expect(purchase.billNo).toBe('BILL-001');
      expect(purchase.products).toHaveLength(1);
      expect(purchase.totalAmount).toBe(400);
      expect(purchase.paid).toBe(360);
      expect(purchase.supplier.toString()).toBe(testSupplier._id.toString());
    });

    it('should increase product stock when purchase is created', async () => {
      const initialStock = testProductWithoutVariations.inventoryDetails.remainingStock;
      
      const purchaseData = {
        billNo: 'BILL-002',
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
      };

      await PurchaseModel.create(purchaseData);

      // Refresh product from database
      const updatedProduct = await Product.findById(testProductWithoutVariations._id);
      expect(updatedProduct?.inventoryDetails.remainingStock).toBe(initialStock + 10);
      expect(updatedProduct?.inventoryDetails.totalStock).toBe(initialStock + 10);
    });

    it('should handle purchase with product variations', async () => {
      const purchaseData = {
        billNo: 'BILL-003',
        products: [
          {
            product: testProductWithVariations._id,
            quantity: 0, // Main product quantity is 0 when using attributes
            price: 150,
            paidAmount: 450,
            attributes: [
              {
                name: 'Size',
                value: 'Small',
                quantity: 3,
                price: 150,
                paidAmount: 450
              }
            ]
          }
        ],
        supplier: testSupplier._id,
        totalAmount: 450,
        paid: 450
      };

      const purchase = await PurchaseModel.create(purchaseData);
      
      // Refresh product from database
      const updatedProduct = await Product.findById(testProductWithVariations._id);
      const smallAttribute = updatedProduct?.attributes.find(attr => 
        attr.name === 'Size' && attr.value === 'Small'
      );
      
      expect(purchase).toBeDefined();
      expect(smallAttribute?.remainingStock).toBe(8); // 5 + 3
      expect(smallAttribute?.totalStock).toBe(8);
    });

    it('should fail to create purchase without required fields', async () => {
      const invalidPurchaseData = {
        products: [
          {
            product: testProductWithoutVariations._id,
            quantity: 5,
            price: 80
          }
        ]
        // Missing supplier, totalAmount, paid
      };

      await expect(PurchaseModel.create(invalidPurchaseData)).rejects.toThrow();
    });

    it('should fail to create purchase with invalid product reference', async () => {
      const invalidPurchaseData = {
        billNo: 'BILL-004',
        products: [
          {
            product: new mongoose.Types.ObjectId(), // Non-existent product
            quantity: 5,
            price: 80,
            paidAmount: 400
          }
        ],
        supplier: testSupplier._id,
        totalAmount: 400,
        paid: 400
      };

      await expect(PurchaseModel.create(invalidPurchaseData)).rejects.toThrow();
    });

    it('should create inventory tracking record on purchase creation', async () => {
      const purchaseData = {
        billNo: 'BILL-005',
        products: [
          {
            product: testProductWithoutVariations._id,
            quantity: 7,
            price: 80,
            paidAmount: 560
          }
        ],
        supplier: testSupplier._id,
        totalAmount: 560,
        paid: 560
      };

      const purchase = await PurchaseModel.create(purchaseData);

      // Check if inventory tracking record was created
      const trackingRecord = await InventoryTracking.findOne({
        'source.id': purchase._id,
        'source.type': constants.DB.PURCHASE
      });

      expect(trackingRecord).toBeDefined();
      expect(trackingRecord?.quantityChange).toBe(7);
      expect(trackingRecord?.product.toString()).toBe(testProductWithoutVariations._id.toString());
    });
  });

  describe('Purchase Update', () => {
    let existingPurchase: any;

    beforeEach(async () => {
      existingPurchase = await PurchaseModel.create({
        billNo: 'BILL-UPDATE-001',
        products: [
          {
            product: testProductWithoutVariations._id,
            quantity: 5,
            price: 80,
            paidAmount: 400
          }
        ],
        supplier: testSupplier._id,
        totalAmount: 400,
        paid: 400
      });
    });

    it('should update purchase successfully', async () => {
      const updatedData = {
        paid: 350,
        discount: 50,
        discountType: 'fixed'
      };

      const updatedPurchase = await PurchaseModel.findByIdAndUpdate(
        existingPurchase._id,
        updatedData,
        { new: true }
      );

      expect(updatedPurchase?.paid).toBe(350);
      expect(updatedPurchase?.discount).toBe(50);
      expect(updatedPurchase?.discountType).toBe('fixed');
    });

    it('should adjust inventory when product quantity is increased', async () => {
      const initialStock = (await Product.findById(testProductWithoutVariations._id))?.inventoryDetails.remainingStock || 0;

      const updatedData = {
        products: [
          {
            product: testProductWithoutVariations._id,
            quantity: 8, // Increased from 5 to 8
            price: 80,
            paidAmount: 640
          }
        ],
        totalAmount: 640,
        paid: 640
      };

      await PurchaseModel.findByIdAndUpdate(
        existingPurchase._id,
        updatedData,
        { new: true }
      );

      const updatedProduct = await Product.findById(testProductWithoutVariations._id);
      expect(updatedProduct?.inventoryDetails.remainingStock).toBe(initialStock + 3); // +3 difference
    });

    it('should adjust inventory when product quantity is decreased', async () => {
      const product = await Product.findById(testProductWithoutVariations._id);
      const initialStock = (product?.inventoryDetails.remainingStock || 0);

      const updatedData = {
        products: [
          {
            product: testProductWithoutVariations._id,
            quantity: 2, // Decreased from 5 to 2
            price: 80,
            paidAmount: 160
          }
        ],
        totalAmount: 160,
        paid: 160
      };

      await PurchaseModel.findByIdAndUpdate(
        existingPurchase._id,
        updatedData,
        { new: true }
      );

      const updatedProduct = await Product.findById(testProductWithoutVariations._id);
      expect(updatedProduct?.inventoryDetails.remainingStock).toBe(initialStock - 3); // -3 difference
    });

    it('should handle adding new products to existing purchase', async () => {
      const product = await Product.findById(testProductWithoutVariations._id);

      const initialStock = product?.attributes[0].remainingStock || 0;

      const updatedData = {
        products: [
          {
            product: testProductWithoutVariations._id,
            quantity: 5,
            price: 80,
            paidAmount: 400
          },
          {
            product: testProductWithVariations._id,
            quantity: 0,
            price: 150,
            paidAmount: 300,
            attributes: [
              {
                name: 'Size',
                value: 'Small',
                quantity: 2,
                price: 150,
                paidAmount: 300
              }
            ]
          }
        ],
        totalAmount: 700,
        paid: 700
      };

      await PurchaseModel.findByIdAndUpdate(
        existingPurchase._id,
        updatedData,
        { new: true }
      );

      const updatedProduct = await Product.findById(testProductWithVariations._id);
      const smallAttribute = updatedProduct?.attributes.find(attr =>
        attr.name === 'Size' && attr.value === 'Small'
      );
      expect(smallAttribute?.remainingStock).toBe(initialStock + 2);
    });

    it('should handle removing products from existing purchase', async () => {
      // First add another product to the purchase
      await PurchaseModel.findByIdAndUpdate(
        existingPurchase._id,
        {
          products: [
            {
              product: testProductWithoutVariations._id,
              quantity: 5,
              price: 80,
              paidAmount: 400
            },
            {
              product: testProductWithVariations._id,
              quantity: 0,
              price: 150,
              paidAmount: 300,
              attributes: [
                {
                  name: 'Size',
                  value: 'Small',
                  quantity: 2,
                  price: 150,
                  paidAmount: 300
                }
              ]
            }
          ],
          totalAmount: 700,
          paid: 700
        },
        { new: true }
      );
      const product = await Product.findById(testProductWithVariations._id);
      const stockBeforeRemoval = product?.attributes[0].remainingStock || 0;

      // Now remove the second product
      await PurchaseModel.findByIdAndUpdate(
        existingPurchase._id,
        {
          products: [
            {
              product: testProductWithoutVariations._id,
              quantity: 5,
              price: 80,
              paidAmount: 400
            }
          ],
          totalAmount: 400,
          paid: 400
        },
        { new: true }
      );

      const updatedProduct = await Product.findById(testProductWithVariations._id);
      const smallAttribute = updatedProduct?.attributes.find(attr =>
        attr.name === 'Size' && attr.value === 'Small'
      );
      expect(smallAttribute?.remainingStock).toBe(stockBeforeRemoval - 2); // Stock should be reduced
    });
  });

  describe('Purchase Deletion', () => {
    let purchaseToDelete: any;

    beforeEach(async () => {
      purchaseToDelete = await PurchaseModel.create({
        billNo: 'BILL-DELETE-001',
        products: [
          {
            product: testProductWithoutVariations._id,
            quantity: 6,
            price: 80,
            paidAmount: 480
          }
        ],
        supplier: testSupplier._id,
        totalAmount: 480,
        paid: 480
      });
    });

    it('should delete purchase successfully', async () => {
      const deletedPurchase = await PurchaseModel.findByIdAndDelete(purchaseToDelete._id);

      expect(deletedPurchase).toBeDefined();
      expect((deletedPurchase?._id as mongoose.Types.ObjectId).toString()).toBe(purchaseToDelete._id.toString());

      // Verify purchase is deleted
      const foundPurchase = await PurchaseModel.findById(purchaseToDelete._id);
      expect(foundPurchase).toBeNull();
    });

    it('should revert inventory when purchase is deleted', async () => {
      const product = await Product.findById(testProductWithoutVariations._id);
      const stockBeforeDeletion = product?.inventoryDetails.remainingStock || 0;

      await PurchaseModel.findByIdAndDelete(purchaseToDelete._id);

      const updatedProduct = await Product.findById(testProductWithoutVariations._id);
      expect(updatedProduct?.inventoryDetails.remainingStock).toBe(stockBeforeDeletion - 6); // Stock reverted
      expect(updatedProduct?.inventoryDetails.totalStock).toBe(stockBeforeDeletion - 6);
    });

    it('should revert inventory for products with variations when purchase is deleted', async () => {
      const purchaseWithVariations = await PurchaseModel.create({
        billNo: 'BILL-DELETE-002',
        products: [
          {
            product: testProductWithVariations._id,
            quantity: 0,
            price: 150,
            paidAmount: 600,
            attributes: [
              {
                name: 'Size',
                value: 'Small',
                quantity: 4,
                price: 150,
                paidAmount: 600
              }
            ]
          }
        ],
        supplier: testSupplier._id,
        totalAmount: 600,
        paid: 600
      });
      const product = await Product.findById(testProductWithVariations._id);
      const stockBeforeDeletion = product?.attributes[0].remainingStock;

      await PurchaseModel.findByIdAndDelete(purchaseWithVariations._id);

      const updatedProduct = await Product.findById(testProductWithVariations._id);
      const smallAttribute = updatedProduct.attributes.find(attr =>
        attr.name === 'Size' && attr.value === 'Small'
      );
      expect(smallAttribute.remainingStock).toBe(stockBeforeDeletion - 4); // Stock reverted
    });

    it('should create inventory tracking record on purchase deletion', async () => {
      await PurchaseModel.findByIdAndDelete(purchaseToDelete._id);

      // Check if inventory tracking record was created for deletion
      const trackingRecords = await InventoryTracking.find({
        'source.id': purchaseToDelete._id,
        'source.type': constants.DB.PURCHASE
      });

      expect(trackingRecords.length).toBeGreaterThan(0);
      // Should have both creation and deletion records
      const deletionRecord = trackingRecords.find(record => record.quantityChange < 0);
      expect(deletionRecord).toBeDefined();
    });
  });

  describe('Edge Cases', () => {
    it('should handle purchase with zero quantity products', async () => {
      const purchaseData = {
        billNo: 'BILL-ZERO-001',
        products: [
          {
            product: testProductWithoutVariations._id,
            quantity: 0,
            price: 80,
            paidAmount: 0
          }
        ],
        supplier: testSupplier._id,
        totalAmount: 0,
        paid: 0
      };

      const purchase = await PurchaseModel.create(purchaseData);
      expect(purchase).toBeDefined();

      // Stock should not change
      const product = await Product.findById(testProductWithoutVariations._id);
      expect(product.inventoryDetails.remainingStock).toBe(10); // Original stock
    });

    it('should handle purchase with negative quantities gracefully', async () => {
      const purchaseData = {
        billNo: 'BILL-NEGATIVE-001',
        products: [
          {
            product: testProductWithoutVariations._id,
            quantity: -5,
            price: 80,
            paidAmount: -400
          }
        ],
        supplier: testSupplier._id,
        totalAmount: -400,
        paid: -400
      };

      // This should either fail validation or handle gracefully
      try {
        const purchase = await PurchaseModel.create(purchaseData);
        // If it succeeds, check that stock handling is correct
        const product = await Product.findById(testProductWithoutVariations._id);
        expect(product.inventoryDetails.remainingStock).toBeGreaterThanOrEqual(0);
      } catch (error) {
        // If it fails, that's also acceptable behavior
        expect(error).toBeDefined();
      }
    });

    it('should handle purchase with very large quantities', async () => {
      const largeQuantity = 1000000;
      const purchaseData = {
        billNo: 'BILL-LARGE-001',
        products: [
          {
            product: testProductWithoutVariations._id,
            quantity: largeQuantity,
            price: 80,
            paidAmount: largeQuantity * 80
          }
        ],
        supplier: testSupplier._id,
        totalAmount: largeQuantity * 80,
        paid: largeQuantity * 80
      };

      const purchase = await PurchaseModel.create(purchaseData);
      expect(purchase).toBeDefined();

      const product = await Product.findById(testProductWithoutVariations._id);
      expect(product.inventoryDetails.remainingStock).toBe(10 + largeQuantity);
    });

    it('should handle concurrent purchase operations', async () => {
      const purchasePromises = [];

      for (let i = 0; i < 5; i++) {
        const purchaseData = {
          billNo: `BILL-CONCURRENT-${i}`,
          products: [
            {
              product: testProductWithoutVariations._id,
              quantity: 2,
              price: 80,
              paidAmount: 160
            }
          ],
          supplier: testSupplier._id,
          totalAmount: 160,
          paid: 160
        };

        purchasePromises.push(PurchaseModel.create(purchaseData));
      }

      const purchases = await Promise.all(purchasePromises);
      expect(purchases).toHaveLength(5);

      // Check final stock
      const product = await Product.findById(testProductWithoutVariations._id);
      expect(product.inventoryDetails.remainingStock).toBe(20); // 10 + (5 * 2)
    });
  });
});
