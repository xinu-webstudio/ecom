import { z } from 'zod';

const BankDetailsSchema = z.object({
	accountHolderName: z.string(),
	accountNumber: z.string(),
	bankName: z.string(),
	branch: z.string(),
	paymentTerms: z.string(),
});

const SupplierSchema = z.object({
	name: z.string(),
	description: z.string().optional(),
	email: z.string().email(),
	phone: z.string(),
	businessType: z.string(),
	contactPerson: z.object({
		name: z.string(),
		phone: z.string(),
		email: z.string().email(),
	}).optional(),
	addresses: z.object({
		district: z.string(),
		address: z.string(),
		province: z.string(),
	}),
	businessInfo: z.object({
		company: z.string(),
		PAN: z.string(),
	}),
	bankDetails: BankDetailsSchema,
	products: z.array(z.string()).optional(),
	logo: z.string().optional(),
});

export default SupplierSchema;