import mongoose from 'mongoose';
import { Order } from '../models/order.model';
import { Product } from '../models/product.model';
import { User } from '../models/user.model';
import { Category } from '../models/category.model';
import constants from '../constants';

describe('Order Stock Management Tests', () => {
  let testUser: any;
  let testCategory: any;
  let testProductWithoutVariations: any;
  let testProductWithVariations: any;

  beforeEach(async () => {
    // Create test user
    testUser = await User.create({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      phone: '1234567890',
      role: 'customer',
      gender: 'male'
    });

    // Create test category
    testCategory = await Category.create({
      name: 'Test Category',
      isActive: true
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
        reorderPoint: 10
      },
      attributes: []
    });

    // Create test product with variations
    testProductWithVariations = await Product.create({
      name: 'Test Product With Variations',
      description: 'A test product with variations',
      sellingPrice: 200,
      sku: 'TEST-002',
      category: testCategory._id,
      inventoryDetails: {
        totalStock: 1, // Minimum required value
        remainingStock: 0,
        usedStock: 0,
        unit: 'pcs',
        reorderPoint: 5
      },
      attributes: [
        {
          name: 'size',
          value: 'small',
          totalStock: 30,
          remainingStock: 30,
          usedStock: 0,
          reorderPoint: 5,
          price: 200
        },
        {
          name: 'size',
          value: 'medium',
          totalStock: 25,
          remainingStock: 25,
          usedStock: 0,
          reorderPoint: 5,
          price: 220
        },
        {
          name: 'size',
          value: 'large',
          totalStock: 20,
          remainingStock: 20,
          usedStock: 0,
          reorderPoint: 3,
          price: 250
        }
      ]
    });
  });

  describe('Order Creation - Stock Reduction on Assignment', () => {
    it('should reduce stock for product without variations when order is assigned', async () => {
      // Get initial stock
      const initialProduct = await Product.findById(testProductWithoutVariations._id);
      expect(initialProduct?.inventoryDetails.remainingStock).toBe(50);
      expect(initialProduct?.inventoryDetails.usedStock).toBe(0);

      // Create order
      const order = await Order.create({
        customer: testUser._id,
        shippingAddress: {
          fullname: 'Test User',
          address: '123 Test St',
          phone: '1234567890',
          email: 'test@example.com'
        },
        billingAddress: {
          fullname: 'Test User',
          address: '123 Test St',
          phone: '1234567890',
          email: 'test@example.com'
        },
        orderedProducts: [
          {
            product: testProductWithoutVariations._id,
            quantity: 5,
            attributes: null
          }
        ],
        totalAmount: 500,
        orderStatus: constants.ORDERSTATUS.PENDING
      });

      // Update order status to assigned with pickup date (this should trigger stock reduction)
      await Order.findByIdAndUpdate(order._id, {
        orderStatus: constants.ORDERSTATUS.ASSIGNED,
        'orderTimeline.pickUp': new Date().toISOString()
      }, { new: true });

      // Check stock after assignment
      const updatedProduct = await Product.findById(testProductWithoutVariations._id);
      expect(updatedProduct?.inventoryDetails.remainingStock).toBe(45); // 50 - 5
      expect(updatedProduct?.inventoryDetails.usedStock).toBe(5);
    });

    it('should reduce stock for product variations when order is assigned', async () => {
      // Create order with variations
      const order = await Order.create({
        customer: testUser._id,
        shippingAddress: {
          fullname: 'Test User',
          address: '123 Test St',
          phone: '1234567890',
          email: 'test@example.com'
        },
        billingAddress: {
          fullname: 'Test User',
          address: '123 Test St',
          phone: '1234567890',
          email: 'test@example.com'
        },
        orderedProducts: [
          {
            product: testProductWithVariations._id,
            quantity: 3,
            attributes: {
              name: 'size',
              value: 'small',
              quantity: 3
            }
          },
          {
            product: testProductWithVariations._id,
            quantity: 2,
            attributes: {
              name: 'size',
              value: 'medium',
              quantity: 2
            }
          }
        ],
        totalAmount: 1040, // (3 * 200) + (2 * 220)
        orderStatus: constants.ORDERSTATUS.PENDING
      });

      // Get initial stock
      const initialProduct = await Product.findById(testProductWithVariations._id);
      const smallVariation = initialProduct?.attributes.find(attr => 
        attr.name === 'size' && attr.value === 'small'
      );
      const mediumVariation = initialProduct?.attributes.find(attr => 
        attr.name === 'size' && attr.value === 'medium'
      );
      
      expect(smallVariation?.remainingStock).toBe(30);
      expect(smallVariation?.usedStock).toBe(0);
      expect(mediumVariation?.remainingStock).toBe(25);
      expect(mediumVariation?.usedStock).toBe(0);

      // Update order status to assigned with pickup date
      await Order.findByIdAndUpdate(order._id, {
        orderStatus: constants.ORDERSTATUS.ASSIGNED,
        'orderTimeline.pickUp': new Date().toISOString()
      }, { new: true });

      // Check stock after assignment
      const updatedProduct = await Product.findById(testProductWithVariations._id);
      const updatedSmallVariation = updatedProduct?.attributes.find(attr => 
        attr.name === 'size' && attr.value === 'small'
      );
      const updatedMediumVariation = updatedProduct?.attributes.find(attr => 
        attr.name === 'size' && attr.value === 'medium'
      );

      expect(updatedSmallVariation?.remainingStock).toBe(27); // 30 - 3
      expect(updatedSmallVariation?.usedStock).toBe(3);
      expect(updatedMediumVariation?.remainingStock).toBe(23); // 25 - 2
      expect(updatedMediumVariation?.usedStock).toBe(2);
    });
  });

  describe('Order Creation - Stock Reduction on Pickup Date', () => {
    it('should reduce stock when pickup date is added to order', async () => {
      // Create order without pickup date
      const order = await Order.create({
        customer: testUser._id,
        shippingAddress: {
          fullname: 'Test User',
          address: '123 Test St',
          phone: '1234567890',
          email: 'test@example.com'
        },
        billingAddress: {
          fullname: 'Test User',
          address: '123 Test St',
          phone: '1234567890',
          email: 'test@example.com'
        },
        orderedProducts: [
          {
            product: testProductWithoutVariations._id,
            quantity: 8,
            attributes: null
          }
        ],
        totalAmount: 800,
        orderStatus: constants.ORDERSTATUS.PENDING,
        orderTimeline: {
          orderCreated: new Date().toISOString(),
          pickUp: null
        }
      });

      // Initial stock check
      const initialProduct = await Product.findById(testProductWithoutVariations._id);
      expect(initialProduct?.inventoryDetails.remainingStock).toBe(50);
      expect(initialProduct?.inventoryDetails.usedStock).toBe(0);

      // Add pickup date (this should trigger stock reduction)
      await Order.findByIdAndUpdate(order._id, {
        'orderTimeline.pickUp': new Date().toISOString()
      }, { new: true });

      // Check stock after pickup date is added
      const updatedProduct = await Product.findById(testProductWithoutVariations._id);
      expect(updatedProduct?.inventoryDetails.remainingStock).toBe(42); // 50 - 8
      expect(updatedProduct?.inventoryDetails.usedStock).toBe(8);
    });
  });

  describe('Multiple Orders - Stock Accumulation', () => {
    it('should correctly accumulate stock reduction across multiple orders', async () => {
      // Create first order
      const order1 = await Order.create({
        customer: testUser._id,
        shippingAddress: {
          fullname: 'Test User',
          address: '123 Test St',
          phone: '1234567890',
          email: 'test@example.com'
        },
        billingAddress: {
          fullname: 'Test User',
          address: '123 Test St',
          phone: '1234567890',
          email: 'test@example.com'
        },
        orderedProducts: [
          {
            product: testProductWithoutVariations._id,
            quantity: 10,
            attributes: null
          }
        ],
        totalAmount: 1000,
        orderStatus: constants.ORDERSTATUS.PENDING
      });

      // Assign first order with pickup date
      await Order.findByIdAndUpdate(order1._id, {
        orderStatus: constants.ORDERSTATUS.ASSIGNED,
        'orderTimeline.pickUp': new Date().toISOString()
      }, { new: true });

      // Check stock after first order
      let product = await Product.findById(testProductWithoutVariations._id);
      expect(product?.inventoryDetails.remainingStock).toBe(40); // 50 - 10
      expect(product?.inventoryDetails.usedStock).toBe(10);

      // Create second order
      const order2 = await Order.create({
        customer: testUser._id,
        shippingAddress: {
          fullname: 'Test User',
          address: '123 Test St',
          phone: '1234567890',
          email: 'test@example.com'
        },
        billingAddress: {
          fullname: 'Test User',
          address: '123 Test St',
          phone: '1234567890',
          email: 'test@example.com'
        },
        orderedProducts: [
          {
            product: testProductWithoutVariations._id,
            quantity: 15,
            attributes: null
          }
        ],
        totalAmount: 1500,
        orderStatus: constants.ORDERSTATUS.PENDING
      });

      // Assign second order with pickup date
      await Order.findByIdAndUpdate(order2._id, {
        orderStatus: constants.ORDERSTATUS.ASSIGNED,
        'orderTimeline.pickUp': new Date().toISOString()
      }, { new: true });

      // Check final stock after both orders
      product = await Product.findById(testProductWithoutVariations._id);
      expect(product?.inventoryDetails.remainingStock).toBe(25); // 50 - 10 - 15
      expect(product?.inventoryDetails.usedStock).toBe(25);
    });

    it('should handle mixed orders with and without variations', async () => {
      // Order 1: Product without variations
      const order1 = await Order.create({
        customer: testUser._id,
        shippingAddress: {
          fullname: 'Test User',
          address: '123 Test St',
          phone: '1234567890',
          email: 'test@example.com'
        },
        billingAddress: {
          fullname: 'Test User',
          address: '123 Test St',
          phone: '1234567890',
          email: 'test@example.com'
        },
        orderedProducts: [
          {
            product: testProductWithoutVariations._id,
            quantity: 7,
            attributes: null
          }
        ],
        totalAmount: 700,
        orderStatus: constants.ORDERSTATUS.PENDING
      });

      // Assign order 1
      await Order.findByIdAndUpdate(order1._id, {
        orderStatus: constants.ORDERSTATUS.ASSIGNED,
        'orderTimeline.pickUp': new Date().toISOString()
      }, { new: true });

      // Order 2: Product with variations
      const order2 = await Order.create({
        customer: testUser._id,
        shippingAddress: {
          fullname: 'Test User',
          address: '123 Test St',
          phone: '1234567890',
          email: 'test@example.com'
        },
        billingAddress: {
          fullname: 'Test User',
          address: '123 Test St',
          phone: '1234567890',
          email: 'test@example.com'
        },
        orderedProducts: [
          {
            product: testProductWithVariations._id,
            quantity: 5,
            attributes: {
              name: 'size',
              value: 'large',
              quantity: 5
            }
          }
        ],
        totalAmount: 1250,
        orderStatus: constants.ORDERSTATUS.PENDING
      });

      // Assign order 2
      await Order.findByIdAndUpdate(order2._id, {
        orderStatus: constants.ORDERSTATUS.ASSIGNED,
        'orderTimeline.pickUp': new Date().toISOString()
      }, { new: true });

      // Check stock for product without variations
      const productWithoutVar = await Product.findById(testProductWithoutVariations._id);
      expect(productWithoutVar?.inventoryDetails.remainingStock).toBe(43); // 50 - 7
      expect(productWithoutVar?.inventoryDetails.usedStock).toBe(7);

      // Check stock for product with variations
      const productWithVar = await Product.findById(testProductWithVariations._id);
      const largeVariation = productWithVar?.attributes.find(attr =>
        attr.name === 'size' && attr.value === 'large'
      );
      expect(largeVariation?.remainingStock).toBe(15); // 20 - 5
      expect(largeVariation?.usedStock).toBe(5);
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should not reduce stock if order status does not change to assigned', async () => {
      // Create order
      const order = await Order.create({
        customer: testUser._id,
        shippingAddress: {
          fullname: 'Test User',
          address: '123 Test St',
          phone: '1234567890',
          email: 'test@example.com'
        },
        billingAddress: {
          fullname: 'Test User',
          address: '123 Test St',
          phone: '1234567890',
          email: 'test@example.com'
        },
        orderedProducts: [
          {
            product: testProductWithoutVariations._id,
            quantity: 5,
            attributes: null
          }
        ],
        totalAmount: 500,
        orderStatus: constants.ORDERSTATUS.PENDING
      });

      // Update to confirmed (not assigned)
      await Order.findByIdAndUpdate(order._id, {
        orderStatus: constants.ORDERSTATUS.CONFIRMED
      }, { new: true });

      // Stock should remain unchanged
      const product = await Product.findById(testProductWithoutVariations._id);
      expect(product?.inventoryDetails.remainingStock).toBe(50);
      expect(product?.inventoryDetails.usedStock).toBe(0);
    });

    it('should handle orders with non-existent products gracefully', async () => {
      const nonExistentProductId = new mongoose.Types.ObjectId();

      // Create order with non-existent product
      const order = await Order.create({
        customer: testUser._id,
        shippingAddress: {
          fullname: 'Test User',
          address: '123 Test St',
          phone: '1234567890',
          email: 'test@example.com'
        },
        billingAddress: {
          fullname: 'Test User',
          address: '123 Test St',
          phone: '1234567890',
          email: 'test@example.com'
        },
        orderedProducts: [
          {
            product: nonExistentProductId,
            quantity: 5,
            attributes: null
          }
        ],
        totalAmount: 500,
        orderStatus: constants.ORDERSTATUS.PENDING
      });

      // This should not throw an error
      await expect(Order.findByIdAndUpdate(order._id, {
        orderStatus: constants.ORDERSTATUS.ASSIGNED
      }, { new: true })).resolves.toBeDefined();
    });
  });
});
