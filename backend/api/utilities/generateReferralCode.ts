import { v4 as uuidv4 } from "uuid";

// Characters to use for the referral code (excluding ambiguous characters)
const REFERRAL_CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/**
 * Generates a unique and user-friendly referral code.
 * @param length - The length of the referral code (default: 8).
 * @returns A unique referral code.
 */
export default function generateReferralCode(length: number = 8): string {
  let code = "";
  const uuid = uuidv4().replace(/-/g, ""); // Remove dashes from UUID

  // Use the UUID as a source of randomness to select characters
  for (let i = 0; i < length; i++) {
    const randomIndex = parseInt(uuid.substring(i * 4, (i + 1) * 4), 16) % REFERRAL_CODE_CHARS.length;
    code += REFERRAL_CODE_CHARS[randomIndex];
  }

  return code;
}