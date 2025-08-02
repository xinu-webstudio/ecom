import request from "supertest";
import app from "./testApp";
import { User } from "../models/user.model";
import { PointTransaction } from "../models/pointTransaction.model";
import { LoyaltyPointCalculationService } from "../services/loyaltyPointCalculation.service";
import { PointTransactionSource } from "../models/pointTransaction.model";
import jwt from "jsonwebtoken";
import constants from "../constants";

describe("Point Transaction API Integration Tests", () => {
  let testUser: any;
  let adminUser: any;
  let userToken: string;
  let adminToken: string;

  beforeEach(async () => {
    // Clear all collections
    await User.deleteMany({});
    await PointTransaction.deleteMany({});

    // Create test users
    testUser = await User.create({
      name: "Test User",
      email: "test@example.com",
      password: "password123",
      gender: "male",
      address: "Test Address",
      addresses: [],
      orders: [],
      referredUsers: [],
      loyaltyPoints: 100,
      role: "customer",
      referralCode: "TEST123"
    });

    adminUser = await User.create({
      name: "Admin User",
      email: "admin@example.com",
      password: "password123",
      gender: "female",
      address: "Admin Address",
      addresses: [],
      orders: [],
      referredUsers: [],
      loyaltyPoints: 0,
      role: "admin",
      referralCode: "ADMIN123"
    });

    // Generate tokens
    userToken = jwt.sign(
      {
        userId: testUser._id.toString(),
        role: testUser.role,
        name: testUser.name,
        email: testUser.email
      },
      constants.JWT_SECRET,
      { expiresIn: "1h" }
    );

    adminToken = jwt.sign(
      {
        userId: adminUser._id.toString(),
        role: adminUser.role,
        name: adminUser.name,
        email: adminUser.email
      },
      constants.JWT_SECRET,
      { expiresIn: "1h" }
    );

    // Create some test transactions
    await LoyaltyPointCalculationService.awardLoyaltyPoints(
      testUser._id.toString(),
      50,
      { type: PointTransactionSource.ORDER, id: testUser._id },
      "Test order points"
    );

    await LoyaltyPointCalculationService.redeemLoyaltyPoints(
      testUser._id.toString(),
      25,
      { type: PointTransactionSource.REDEMPTION },
      "Test redemption"
    );
  });

  describe("GET /point-transactions/history", () => {
    it("should get user's own point history", async () => {
      const response = await request(app)
        .get("/api/v1/en/point-transactions/history")
        .set("Authorization", `Bearer ${userToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.transactions).toHaveLength(2);
      expect(response.body.data.pagination).toBeDefined();
    });

    it("should get user history with filters", async () => {
      const response = await request(app)
        .get("/api/v1/en/point-transactions/history?transactionType=EARNED&limit=1")
        .set("Authorization", `Bearer ${userToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.transactions).toHaveLength(1);
      expect(response.body.data.transactions[0].transactionType).toBe("EARNED");
    });

    it("should allow admin to get any user's history", async () => {
      const response = await request(app)
        .get(`/api/v1/en/point-transactions/history/${testUser._id}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.transactions).toHaveLength(2);
    });

    it("should deny access to other user's history for non-admin", async () => {
      const response = await request(app)
        .get(`/api/v1/en/point-transactions/history/${adminUser._id}`)
        .set("Authorization", `Bearer ${userToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Access denied");
    });
  });

  describe("GET /point-transactions/balance", () => {
    it("should get user's current points balance", async () => {
      const response = await request(app)
        .get("/api/v1/en/point-transactions/balance")
        .set("Authorization", `Bearer ${userToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.balance).toBe(125); // 100 initial + 50 earned - 25 redeemed
    });
  });

  describe("POST /point-transactions/redeem", () => {
    it("should allow user to redeem their own points", async () => {
      const response = await request(app)
        .post("/api/v1/en/point-transactions/redeem")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          points: 50,
          description: "Redeem for discount"
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.pointsRedeemed).toBe(50);
      expect(response.body.data.remainingPoints).toBe(75);
    });

    it("should fail when redeeming more points than available", async () => {
      const response = await request(app)
        .post("/api/v1/en/point-transactions/redeem")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          points: 200,
          description: "Redeem too many points"
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe("Admin endpoints", () => {
    it("should allow admin to award points", async () => {
      const response = await request(app)
        .post("/api/v1/en/point-transactions/award")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          userId: testUser._id.toString(),
          points: 100,
          description: "Admin bonus points"
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.points).toBe(100);
    });

    it("should allow admin to adjust points", async () => {
      const response = await request(app)
        .post("/api/v1/en/point-transactions/adjust")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          userId: testUser._id.toString(),
          pointsAdjustment: -50,
          reason: "Correction for system error"
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.pointsAdjustment).toBe(-50);
    });

    it("should deny admin endpoints to regular users", async () => {
      const response = await request(app)
        .post("/api/v1/en/point-transactions/award")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          userId: testUser._id.toString(),
          points: 100,
          description: "Unauthorized attempt"
        })
        .expect(403);

      expect(response.body.success).toBe(false);
    });
  });

  describe("Authentication", () => {
    it("should require authentication for all endpoints", async () => {
      await request(app)
        .get("/api/v1/en/point-transactions/history")
        .expect(401);

      await request(app)
        .post("/api/v1/en/point-transactions/redeem")
        .send({ points: 50, description: "Test" })
        .expect(401);
    });
  });
});
