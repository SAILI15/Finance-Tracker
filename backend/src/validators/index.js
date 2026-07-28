const { z } = require('zod');

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  email: z.string().trim().toLowerCase().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  phone: z.string().trim().optional(),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  phone: z.string().trim().optional(),
  creditScore: z.coerce.number().min(300).max(900).optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters'),
});

const bankAccountSchema = z.object({
  bankName: z.string().trim().min(2, 'Bank name is required'),
  accountType: z.enum(['Savings', 'Current']),
  accountNumber: z.string().trim().min(6, 'Account number looks too short').max(20),
  balance: z.coerce.number().min(0),
});

const loanSchema = z.object({
  loanType: z.string().trim().min(2, 'Loan type is required'),
  bankName: z.string().trim().min(2, 'Bank name is required'),
  loanAmount: z.coerce.number().positive('Loan amount must be positive'),
  interestRate: z.coerce.number().min(0).max(100),
  tenureMonths: z.coerce.number().int().positive(),
  emiAmount: z.coerce.number().positive('EMI amount must be positive'),
  outstandingAmount: z.coerce.number().min(0),
  nextDueDate: z.coerce.date(),
});

const creditCardSchema = z.object({
  bankName: z.string().trim().min(2, 'Bank name is required'),
  cardLast4: z.string().regex(/^\d{4}$/, 'Must be exactly 4 digits'),
  creditLimit: z.coerce.number().positive('Credit limit must be positive'),
  outstandingAmount: z.coerce.number().min(0).optional(),
  statementDate: z.coerce.number().int().min(1).max(31),
  dueDate: z.coerce.number().int().min(1).max(31),
  minDue: z.coerce.number().min(0).optional(),
});

const debitCardSchema = z.object({
  bankAccount: z.string().min(1, 'Linked bank account is required'),
  bankName: z.string().trim().min(2, 'Bank name is required'),
  cardLast4: z.string().regex(/^\d{4}$/, 'Must be exactly 4 digits'),
  dailyLimit: z.coerce.number().positive('Daily limit must be positive'),
});

const transactionSchema = z.object({
  type: z.enum(['income', 'expense']),
  amount: z.coerce.number().positive('Amount must be positive'),
  category: z.string().trim().min(1, 'Category is required'),
  description: z.string().trim().max(200).optional(),
  paymentMethod: z.enum(['Cash', 'Card', 'UPI', 'Bank Transfer']).optional(),
  date: z.coerce.date(),
});

module.exports = {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  changePasswordSchema,
  bankAccountSchema,
  loanSchema,
  creditCardSchema,
  debitCardSchema,
  transactionSchema,
};
