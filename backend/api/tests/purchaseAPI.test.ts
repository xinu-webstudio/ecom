import request from 'supertest';
import mongoose from 'mongoose';
import { PurchaseModel } from '../models/purchase.model';
import { PurchaseReturn } from '../models/purchaseReturn.model';
import { Product } from '../models/product.model';
import { User } from '../models/user.model';
import { Category } from '../models/category.model';
import { Supplier } from '../models/supplier.model';
import app from '../testApp'; // Assuming you have a test app setup

describe('Purchase API Routes Tests', () => {
  let testUser: any;
  let testCategory: any;
  let testSupplier: any;
  let testProduct: any;
  let authToken: string;

  beforeEach(async () => {
    // Create test user
    testUser = await User.create({
      name: 'Test Admin',
      email: 'admin@test.com',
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

    // Login to get auth token
    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin@test.com',
        password: 'password123'
      });

    authToken = loginResponse.body.token;
  });

  describe('POST /api/purchase', () => {
    it('should create a new purchase successfully', async () => {
      const purchaseData = {
        billNo: 'API-001',
        products: [
          {
            product: testProduct._id.toString(),
            quantity: 10,
            price: 80,
            paidAmount: 800
          }
        ],
        supplier: testSupplier._id.toString(),
        totalAmount: 800,
        paid: 800
      };

      const response = await request(app)
        .post('/api/purchase')
        .set('Authorization', `Bearer ${authToken}`)
        .send(purchaseData)
        .expect(201);

      expect(response.body).toBeDefined();
      expect(response.body.billNo).toBe('API-001');
      expect(response.body.totalAmount).toBe(800);
      expect(response.body.products).toHaveLength(1);
    });

    it('should fail to create purchase without authentication', async () => {
      const purchaseData = {
        billNo: 'API-002',
        products: [
          {
            product: testProduct._id.toString(),
            quantity: 5,
            price: 80,
            paidAmount: 400
          }
        ],
        supplier: testSupplier._id.toString(),
        totalAmount: 400,
        paid: 400
      };

      await request(app)
        .post('/api/purchase')
        .send(purchaseData)
        .expect(401);
    });

    it('should fail to create purchase with invalid data', async () => {
      const invalidPurchaseData = {
        billNo: 'API-003',
        products: [
          {
            product: testProduct._id.toString(),
            quantity: 5,
            price: 80
            // Missing paidAmount
          }
        ]
        // Missing supplier, totalAmount, paid
      };

      await request(app)
        .post('/api/purchase')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidPurchaseData)
        .expect(400);
    });

    it('should increase product stock when purchase is created via API', async () => {
      const initialStock = testProduct.inventoryDetails.remainingStock;
      
      const purchaseData = {
        billNo: 'API-004',
        products: [
          {
            product: testProduct._id.toString(),
            quantity: 15,
            price: 80,
            paidAmount: 1200
          }
        ],
        supplier: testSupplier._id.toString(),
        totalAmount: 1200,
        paid: 1200
      };

      await request(app)
        .post('/api/purchase')
        .set('Authorization', `Bearer ${authToken}`)
        .send(purchaseData)
        .expect(201);

      // Check if stock was increased
      const updatedProduct = await Product.findById(testProduct._id);
      expect(updatedProduct.inventoryDetails.remainingStock).toBe(initialStock + 15);
    });
  });

  describe('GET /api/purchase', () => {
    let testPurchases: any[];

    beforeEach(async () => {
      // Create test purchases
      testPurchases = [];
      for (let i = 0; i < 3; i++) {
        const purchase = await PurchaseModel.create({
          billNo: `GET-TEST-${i}`,
          products: [
            {
              product: testProduct._id,
              quantity: 5 + i,
              price: 80,
              paidAmount: (5 + i) * 80
            }
          ],
          supplier: testSupplier._id,
          totalAmount: (5 + i) * 80,
          paid: (5 + i) * 80
        });
        testPurchases.push(purchase);
      }
    });

    it('should get all purchases successfully', async () => {
      const response = await request(app)
        .get('/api/purchase')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toBeDefined();
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThanOrEqual(3);
    });

    it('should fail to get purchases without authentication', async () => {
      await request(app)
        .get('/api/purchase')
        .expect(401);
    });
  });

  describe('GET /api/purchase/:id', () => {
    let testPurchase: any;

    beforeEach(async () => {
      testPurchase = await PurchaseModel.create({
        billNo: 'GET-BY-ID-001',
        products: [
          {
            product: testProduct._id,
            quantity: 8,
            price: 80,
            paidAmount: 640
          }
        ],
        supplier: testSupplier._id,
        totalAmount: 640,
        paid: 640
      });
    });

    it('should get purchase by ID successfully', async () => {
      const response = await request(app)
        .get(`/api/purchase/${testPurchase._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toBeDefined();
      expect(response.body._id).toBe(testPurchase._id.toString());
      expect(response.body.billNo).toBe('GET-BY-ID-001');
      expect(response.body.totalAmount).toBe(640);
    });

    it('should return 404 for non-existent purchase', async () => {
      const nonExistentId = new mongoose.Types.ObjectId();
      
      await request(app)
        .get(`/api/purchase/${nonExistentId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });

    it('should return 400 for invalid purchase ID format', async () => {
      await request(app)
        .get('/api/purchase/invalid-id')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);
    });
  });

  describe('PUT /api/purchase/:id', () => {
    let testPurchase: any;

    beforeEach(async () => {
      testPurchase = await PurchaseModel.create({
        billNo: 'UPDATE-001',
        products: [
          {
            product: testProduct._id,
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

    it('should update purchase successfully', async () => {
      const updateData = {
        paid: 450,
        discount: 30,
        discountType: 'fixed'
      };

      const response = await request(app)
        .put(`/api/purchase/${testPurchase._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body).toBeDefined();
      expect(response.body.paid).toBe(450);
      expect(response.body.discount).toBe(30);
      expect(response.body.discountType).toBe('fixed');
    });

    it('should adjust inventory when updating purchase quantities', async () => {
      const initialStock = (await Product.findById(testProduct._id)).inventoryDetails.remainingStock;
      
      const updateData = {
        products: [
          {
            product: testProduct._id.toString(),
            quantity: 10, // Increased from 6 to 10
            price: 80,
            paidAmount: 800
          }
        ],
        totalAmount: 800,
        paid: 800
      };

      await request(app)
        .put(`/api/purchase/${testPurchase._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(200);

      // Check if stock was adjusted
      const updatedProduct = await Product.findById(testProduct._id);
      expect(updatedProduct.inventoryDetails.remainingStock).toBe(initialStock + 4); // +4 difference
    });

    it('should fail to update non-existent purchase', async () => {
      const nonExistentId = new mongoose.Types.ObjectId();
      
      await request(app)
        .put(`/api/purchase/${nonExistentId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ paid: 400 })
        .expect(404);
    });
  });

  describe('DELETE /api/purchase/:id', () => {
    let testPurchase: any;

    beforeEach(async () => {
      testPurchase = await PurchaseModel.create({
        billNo: 'DELETE-001',
        products: [
          {
            product: testProduct._id,
            quantity: 7,
            price: 80,
            paidAmount: 560
          }
        ],
        supplier: testSupplier._id,
        totalAmount: 560,
        paid: 560
      });
    });

    it('should delete purchase successfully', async () => {
      await request(app)
        .delete(`/api/purchase/${testPurchase._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Verify purchase is deleted
      const deletedPurchase = await PurchaseModel.findById(testPurchase._id);
      expect(deletedPurchase).toBeNull();
    });

    it('should revert inventory when purchase is deleted', async () => {
      const stockBeforeDeletion = (await Product.findById(testProduct._id)).inventoryDetails.remainingStock;
      
      await request(app)
        .delete(`/api/purchase/${testPurchase._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Check if stock was reverted
      const updatedProduct = await Product.findById(testProduct._id);
      expect(updatedProduct.inventoryDetails.remainingStock).toBe(stockBeforeDeletion - 7); // Stock reverted
    });

    it('should fail to delete non-existent purchase', async () => {
      const nonExistentId = new mongoose.Types.ObjectId();
      
      await request(app)
        .delete(`/api/purchase/${nonExistentId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });
  });

  describe('Purchase Return API Routes', () => {
    let testPurchase: any;

    beforeEach(async () => {
      testPurchase = await PurchaseModel.create({
        billNo: 'RETURN-TEST-001',
        products: [
          {
            product: testProduct._id,
            quantity: 12,
            price: 80,
            paidAmount: 960
          }
        ],
        supplier: testSupplier._id,
        totalAmount: 960,
        paid: 960
      });
    });

    describe('POST /api/purchase-return', () => {
      it('should create a purchase return successfully', async () => {
        const returnData = {
          originalPurchase: testPurchase._id.toString(),
          products: [
            {
              product: testProduct._id.toString(),
              quantity: 3,
              price: 80,
              refundAmount: 240,
              reason: 'API test return'
            }
          ],
          supplier: testSupplier._id.toString(),
          totalRefundAmount: 240,
          notes: 'Test return via API'
        };

        const response = await request(app)
          .post('/api/purchase-return')
          .set('Authorization', `Bearer ${authToken}`)
          .send(returnData)
          .expect(201);

        expect(response.body).toBeDefined();
        expect(response.body.totalRefundAmount).toBe(240);
        expect(response.body.notes).toBe('Test return via API');
      });

      it('should reduce product stock when return is created via API', async () => {
        const initialStock = (await Product.findById(testProduct._id)).inventoryDetails.remainingStock;
        
        const returnData = {
          originalPurchase: testPurchase._id.toString(),
          products: [
            {
              product: testProduct._id.toString(),
              quantity: 5,
              price: 80,
              refundAmount: 400,
              reason: 'Stock reduction test'
            }
          ],
          supplier: testSupplier._id.toString(),
          totalRefundAmount: 400
        };

        await request(app)
          .post('/api/purchase-return')
          .set('Authorization', `Bearer ${authToken}`)
          .send(returnData)
          .expect(201);

        // Check if stock was reduced
        const updatedProduct = await Product.findById(testProduct._id);
        expect(updatedProduct.inventoryDetails.remainingStock).toBe(initialStock - 5);
      });

      it('should fail to create return without authentication', async () => {
        const returnData = {
          originalPurchase: testPurchase._id.toString(),
          products: [
            {
              product: testProduct._id.toString(),
              quantity: 2,
              price: 80,
              refundAmount: 160,
              reason: 'Unauthorized test'
            }
          ],
          supplier: testSupplier._id.toString(),
          totalRefundAmount: 160
        };

        await request(app)
          .post('/api/purchase-return')
          .send(returnData)
          .expect(401);
      });
    });

    describe('GET /api/purchase-return', () => {
      beforeEach(async () => {
        // Create test returns
        for (let i = 0; i < 2; i++) {
          await PurchaseReturn.create({
            originalPurchase: testPurchase._id,
            products: [
              {
                product: testProduct._id,
                quantity: 1,
                price: 80,
                refundAmount: 80,
                reason: `API test return ${i}`
              }
            ],
            supplier: testSupplier._id,
            totalRefundAmount: 80
          });
        }
      });

      it('should get all purchase returns successfully', async () => {
        const response = await request(app)
          .get('/api/purchase-return')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(response.body).toBeDefined();
        expect(Array.isArray(response.body)).toBe(true);
        expect(response.body.length).toBeGreaterThanOrEqual(2);
      });
    });
  });

  describe('Authorization Tests', () => {
    let customerUser: any;
    let customerToken: string;

    beforeEach(async () => {
      // Create customer user (non-admin)
      customerUser = await User.create({
        name: 'Customer User',
        email: 'customer@test.com',
        password: 'password123',
        phone: '9999999999',
        role: 'customer',
        gender: 'female'
      });

      // Login as customer
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'customer@test.com',
          password: 'password123'
        });

      customerToken = loginResponse.body.token;
    });

    it('should deny purchase creation for non-admin users', async () => {
      const purchaseData = {
        billNo: 'UNAUTHORIZED-001',
        products: [
          {
            product: testProduct._id.toString(),
            quantity: 5,
            price: 80,
            paidAmount: 400
          }
        ],
        supplier: testSupplier._id.toString(),
        totalAmount: 400,
        paid: 400
      };

      await request(app)
        .post('/api/purchase')
        .set('Authorization', `Bearer ${customerToken}`)
        .send(purchaseData)
        .expect(403);
    });

    it('should deny purchase return creation for non-admin users', async () => {
      const testPurchase = await PurchaseModel.create({
        billNo: 'AUTH-TEST-001',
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

      const returnData = {
        originalPurchase: testPurchase._id.toString(),
        products: [
          {
            product: testProduct._id.toString(),
            quantity: 2,
            price: 80,
            refundAmount: 160,
            reason: 'Unauthorized return'
          }
        ],
        supplier: testSupplier._id.toString(),
        totalRefundAmount: 160
      };

      await request(app)
        .post('/api/purchase-return')
        .set('Authorization', `Bearer ${customerToken}`)
        .send(returnData)
        .expect(403);
    });
  });
});
