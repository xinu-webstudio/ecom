import { z } from 'zod';

export const addressValidation = {
	body: z.object({
		streetAddress: z.string().min(1, "Street address is required"),
		landmark: z.string().optional(), // Optional if it's not mandatory
		city: z.string().min(1, "City is required"),
		state: z.string().min(1, "State is required"),
		phone: z.string().regex(/^[0-9]{10,15}$/, "Phone number must be between 10 to 15 digits"),
		postalCode: z.string().min(1, "Postal code is required"),
		country: z.string().min(1, "Country is required"),
		isDefault: z.boolean().default(false),
		addressType: z.string().min(1, "Address type is required") // Could be "home", "work", etc.
	}),

	// Schema for ID parameter validation
	params: z.object({
		id: z.string().min(1, "Address ID is required")
	}),

	// Schema for query parameters (if needed)
	query: z.object({}).optional(),
};

