"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedDiscountRules = seedDiscountRules;
const mongoose_1 = __importDefault(require("mongoose"));
const discountRule_model_1 = require("../models/discountRule.model");
const user_model_1 = require("../models/user.model");
const constants_1 = __importDefault(require("../constants"));
function seedDiscountRules() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            console.log("🌱 Seeding discount rules...");
            // Find an admin user to assign as creator
            let adminUser = yield user_model_1.User.findOne({
                role: { $in: [constants_1.default.USERROLE.ADMIN, constants_1.default.USERROLE.SUPERADMIN] }
            });
            if (!adminUser) {
                console.log("⚠️  No admin user found. Creating a default admin user for seeding...");
                adminUser = yield user_model_1.User.create({
                    name: "System Admin",
                    email: "admin@system.com",
                    password: "hashedpassword", // This should be properly hashed in real scenario
                    role: constants_1.default.USERROLE.ADMIN,
                    phone: "1234567890",
                    dob: "1990-01-01",
                    gender: "prefer-not-to-say",
                    isVerified: true,
                    isActive: true,
                });
            }
            // Clear existing discount rules
            yield discountRule_model_1.DiscountRule.deleteMany({});
            const discountRules = [
                {
                    name: "First 5 Orders - 10% Off",
                    description: "Get 10% discount on your first 5 orders",
                    type: constants_1.default.DISCOUNT_RULE_TYPE.FIRST_N_ORDERS,
                    discountType: constants_1.default.DISCOUNT_TYPE.PERCENTAGE,
                    discountValue: 10,
                    conditions: {
                        orderCount: 5,
                    },
                    limitations: {
                        maxUsagePerUser: 5,
                        maxDiscountAmount: 500, // Maximum ₹500 discount
                    },
                    validity: {
                        startDate: new Date(),
                        isActive: true,
                    },
                    priority: 90,
                    createdBy: adminUser._id,
                },
                {
                    name: "New User Welcome - ₹100 Off",
                    description: "₹100 off for new users on their first order",
                    type: constants_1.default.DISCOUNT_RULE_TYPE.FIRST_N_ORDERS,
                    discountType: constants_1.default.DISCOUNT_TYPE.FIXED_AMOUNT,
                    discountValue: 100,
                    conditions: {
                        orderCount: 1,
                        minOrderValue: 500,
                    },
                    limitations: {
                        maxUsagePerUser: 1,
                    },
                    validity: {
                        startDate: new Date(),
                        isActive: true,
                    },
                    priority: 95,
                    createdBy: adminUser._id,
                },
                {
                    name: "Minimum Order ₹1000 - 5% Off",
                    description: "5% discount on orders above ₹1000",
                    type: constants_1.default.DISCOUNT_RULE_TYPE.MINIMUM_ORDER_VALUE,
                    discountType: constants_1.default.DISCOUNT_TYPE.PERCENTAGE,
                    discountValue: 5,
                    conditions: {
                        minOrderValue: 1000,
                    },
                    limitations: {
                        maxDiscountAmount: 200, // Maximum ₹200 discount
                    },
                    validity: {
                        startDate: new Date(),
                        isActive: true,
                    },
                    priority: 50,
                    createdBy: adminUser._id,
                },
                {
                    name: "Premium Customer - 15% Off",
                    description: "15% discount for premium customers",
                    type: constants_1.default.DISCOUNT_RULE_TYPE.USER_BASED,
                    discountType: constants_1.default.DISCOUNT_TYPE.PERCENTAGE,
                    discountValue: 15,
                    conditions: {
                        userRoles: [constants_1.default.USERROLE.CUSTOMER],
                        minOrderValue: 2000,
                    },
                    limitations: {
                        maxUsagePerUser: 10,
                        maxDiscountAmount: 1000,
                    },
                    validity: {
                        startDate: new Date(),
                        endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days from now
                        isActive: true,
                    },
                    priority: 70,
                    createdBy: adminUser._id,
                },
                {
                    name: "Weekend Special - ₹50 Off",
                    description: "₹50 off on weekend orders",
                    type: constants_1.default.DISCOUNT_RULE_TYPE.MINIMUM_ORDER_VALUE,
                    discountType: constants_1.default.DISCOUNT_TYPE.FIXED_AMOUNT,
                    discountValue: 50,
                    conditions: {
                        minOrderValue: 300,
                    },
                    limitations: {
                        maxUsagePerUser: 2,
                        maxTotalUsage: 1000,
                    },
                    validity: {
                        startDate: new Date(),
                        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
                        isActive: true,
                    },
                    priority: 30,
                    createdBy: adminUser._id,
                },
            ];
            const createdRules = yield discountRule_model_1.DiscountRule.insertMany(discountRules);
            console.log(`✅ Successfully seeded ${createdRules.length} discount rules:`);
            createdRules.forEach(rule => {
                console.log(`   - ${rule.name} (${rule.discountType}: ${rule.discountValue}${rule.discountType === 'percentage' ? '%' : '₹'})`);
            });
            return createdRules;
        }
        catch (error) {
            console.error("❌ Error seeding discount rules:", error);
            throw error;
        }
    });
}
// Run seeder if called directly
if (require.main === module) {
    mongoose_1.default.connect(process.env.MONGO_URI || constants_1.default.URI)
        .then(() => __awaiter(void 0, void 0, void 0, function* () {
        console.log("📦 Connected to MongoDB");
        yield seedDiscountRules();
        console.log("🎉 Seeding completed!");
        process.exit(0);
    }))
        .catch((error) => {
        console.error("❌ Database connection error:", error);
        process.exit(1);
    });
}
