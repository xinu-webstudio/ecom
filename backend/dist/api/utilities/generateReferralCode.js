"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = generateReferralCode;
const uuid_1 = require("uuid");
// Characters to use for the referral code (excluding ambiguous characters)
const REFERRAL_CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
/**
 * Generates a unique and user-friendly referral code.
 * @param length - The length of the referral code (default: 8).
 * @returns A unique referral code.
 */
function generateReferralCode(length = 8) {
    let code = "";
    const uuid = (0, uuid_1.v4)().replace(/-/g, ""); // Remove dashes from UUID
    // Use the UUID as a source of randomness to select characters
    for (let i = 0; i < length; i++) {
        const randomIndex = parseInt(uuid.substring(i * 4, (i + 1) * 4), 16) % REFERRAL_CODE_CHARS.length;
        code += REFERRAL_CODE_CHARS[randomIndex];
    }
    return code;
}
