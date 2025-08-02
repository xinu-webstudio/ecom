import request from "supertest";
import app, { waitForGraphQL } from "./testApp";
import { User } from "../models/user.model";
import { PointTransaction, PointTransactionType, PointTransactionSource } from "../models/pointTransaction.model";
import { LoyaltyPointCalculationService } from "../services/loyaltyPointCalculation.service";
import jwt from "jsonwebtoken";
import constants from "../constants";

describe("Point Transaction GraphQL Integration Tests", () => {
  let testUser: any;
  let adminUser: any;
  let userToken: string;
  let adminToken: string;
  let testApp: any;

  beforeAll(async () => {
    // Wait for GraphQL to be ready
    testApp = await waitForGraphQL();
  });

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
      { userId: testUser._id.toString(), email: testUser.email, _id: testUser._id.toString(), role: testUser.role },
      constants.JWT_SECRET,
      { expiresIn: "1h" }
    );

    adminToken = jwt.sign(
      { userId: adminUser._id.toString(), email: adminUser.email, _id: adminUser._id.toString(), role: adminUser.role },
      constants.JWT_SECRET,
      { expiresIn: "1h" }
    );

    // Create some test transactions
    await LoyaltyPointCalculationService.awardLoyaltyPoints(
      testUser._id.toString(),
      50,
      { type: PointTransactionSource.ORDER, id: testUser._id },
      "Test order points",
      { orderAmount: 500 }
    );

    await LoyaltyPointCalculationService.redeemLoyaltyPoints(
      testUser._id.toString(),
      25,
      { type: PointTransactionSource.REDEMPTION },
      "Test redemption"
    );
  });

  describe("getUserPointHistory", () => {
    const GET_USER_POINT_HISTORY = `
      query GetUserPointHistory($input: PointHistoryInput!) {
        getUserPointHistory(input: $input) {
          transactions {
            _id
            transactionType
            points
            description
            balanceAfter
            createdAt
          }
          pagination {
            limit
            offset
            total
          }
        }
      }
    `;

    it("should get user's own point history", async () => {
      const response = await request(testApp)
        .post("/graphql")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          query: GET_USER_POINT_HISTORY,
          variables: {
            input: {
              userId: testUser._id.toString(),
              limit: 10,
              offset: 0
            }
          }
        });

      expect(response.status).toBe(200);
      expect(response.body.data.getUserPointHistory).toBeDefined();
      expect(response.body.data.getUserPointHistory.transactions).toHaveLength(2);
      expect(response.body.data.getUserPointHistory.pagination.total).toBe(2);
    });

    it("should get point history without userId (using context)", async () => {
      const response = await request(testApp)
        .post("/graphql")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          query: GET_USER_POINT_HISTORY,
          variables: {
            input: {
              limit: 10,
              offset: 0
            }
          }
        });

      expect(response.status).toBe(200);
      expect(response.body.data.getUserPointHistory).toBeDefined();
      expect(response.body.data.getUserPointHistory.transactions).toHaveLength(2);
    });

    it("should allow admin to access any user's history", async () => {
      const response = await request(testApp)
        .post("/graphql")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          query: GET_USER_POINT_HISTORY,
          variables: {
            input: {
              userId: testUser._id.toString(),
              limit: 10,
              offset: 0
            }
          }
        });

      expect(response.status).toBe(200);
      expect(response.body.data.getUserPointHistory).toBeDefined();
      expect(response.body.data.getUserPointHistory.transactions).toHaveLength(2);
    });

    it("should filter by transaction type", async () => {
      const response = await request(testApp)
        .post("/graphql")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          query: GET_USER_POINT_HISTORY,
          variables: {
            input: {
              userId: testUser._id.toString(),
              transactionType: "EARNED",
              limit: 10,
              offset: 0
            }
          }
        });

      expect(response.status).toBe(200);
      expect(response.body.data.getUserPointHistory.transactions).toHaveLength(1);
      expect(response.body.data.getUserPointHistory.transactions[0].transactionType).toBe("EARNED");
    });
  });

  describe("getUserPointSummary", () => {
    const GET_USER_POINT_SUMMARY = `
      query GetUserPointSummary($userId: ID) {
        getUserPointSummary(userId: $userId) {
          summary {
            transactionType
            totalPoints
            count
            lastTransaction
          }
          userId
        }
      }
    `;

    it("should get user's point summary", async () => {
      const response = await request(testApp)
        .post("/graphql")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          query: GET_USER_POINT_SUMMARY,
          variables: {
            userId: testUser._id.toString()
          }
        });

      expect(response.status).toBe(200);
      expect(response.body.data.getUserPointSummary).toBeDefined();
      expect(response.body.data.getUserPointSummary.summary).toHaveLength(2);
      expect(response.body.data.getUserPointSummary.userId).toBe(testUser._id.toString());
    });
  });

  describe("getUserPointsBalance", () => {
    const GET_USER_POINTS_BALANCE = `
      query GetUserPointsBalance($userId: ID) {
        getUserPointsBalance(userId: $userId) {
          userId
          balance
        }
      }
    `;

    it("should get user's points balance", async () => {
      const response = await request(testApp)
        .post("/graphql")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          query: GET_USER_POINTS_BALANCE,
          variables: {
            userId: testUser._id.toString()
          }
        });

      expect(response.status).toBe(200);
      expect(response.body.data.getUserPointsBalance).toBeDefined();
      expect(response.body.data.getUserPointsBalance.balance).toBe(125); // 100 + 50 - 25
      expect(response.body.data.getUserPointsBalance.userId).toBe(testUser._id.toString());
    });
  });

  describe("getPointUsageSuggestions", () => {
    const GET_POINT_USAGE_SUGGESTIONS = `
      query GetPointUsageSuggestions($input: PointUsageInput!) {
        getPointUsageSuggestions(input: $input) {
          canUsePoints
          maxPoints
          maxDiscount
          suggestions {
            points
            discount
            description
          }
        }
      }
    `;

    it("should get point usage suggestions for an order", async () => {
      const response = await request(testApp)
        .post("/graphql")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          query: GET_POINT_USAGE_SUGGESTIONS,
          variables: {
            input: {
              orderAmount: 1000,
              userId: testUser._id.toString()
            }
          }
        });

      expect(response.status).toBe(200);
      expect(response.body.data.getPointUsageSuggestions).toBeDefined();
      expect(response.body.data.getPointUsageSuggestions.canUsePoints).toBeDefined();
      expect(response.body.data.getPointUsageSuggestions.maxPoints).toBeGreaterThanOrEqual(0);
      expect(response.body.data.getPointUsageSuggestions.maxDiscount).toBeGreaterThanOrEqual(0);
      expect(Array.isArray(response.body.data.getPointUsageSuggestions.suggestions)).toBe(true);
    });

    it("should get suggestions without userId (using context)", async () => {
      const response = await request(testApp)
        .post("/graphql")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          query: GET_POINT_USAGE_SUGGESTIONS,
          variables: {
            input: {
              orderAmount: 500
            }
          }
        });

      expect(response.status).toBe(200);
      expect(response.body.data.getPointUsageSuggestions).toBeDefined();
      expect(response.body.data.getPointUsageSuggestions.canUsePoints).toBeDefined();
    });

    it("should allow admin to get suggestions for any user", async () => {
      const response = await request(testApp)
        .post("/graphql")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          query: GET_POINT_USAGE_SUGGESTIONS,
          variables: {
            input: {
              orderAmount: 800,
              userId: testUser._id.toString()
            }
          }
        });

      expect(response.status).toBe(200);
      expect(response.body.data.getPointUsageSuggestions).toBeDefined();
    });

    it("should handle invalid order amount", async () => {
      const response = await request(testApp)
        .post("/graphql")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          query: GET_POINT_USAGE_SUGGESTIONS,
          variables: {
            input: {
              orderAmount: -100,
              userId: testUser._id.toString()
            }
          }
        });

      expect(response.status).toBe(200);
      expect(response.body.errors).toBeDefined();
      expect(response.body.errors[0].message).toContain("Valid order amount is required");
    });
  });

  describe("Error handling", () => {
    const GET_USER_POINT_HISTORY = `
      query GetUserPointHistory($input: PointHistoryInput!) {
        getUserPointHistory(input: $input) {
          transactions {
            _id
          }
        }
      }
    `;

    it("should handle invalid user ID", async () => {
      const response = await request(testApp)
        .post("/graphql")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          query: GET_USER_POINT_HISTORY,
          variables: {
            input: {
              userId: "invalid-id",
              limit: 10,
              offset: 0
            }
          }
        });

      expect(response.status).toBe(200);
      expect(response.body.errors).toBeDefined();
      expect(response.body.errors[0].message).toContain("Invalid user ID");
    });
  });
});
