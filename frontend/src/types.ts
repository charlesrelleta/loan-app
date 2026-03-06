export interface User {
  id: number;
  email: string;
  name: string;
  role: 'USER' | 'ADMIN';
}

export interface Loan {
  id: number;
  amount: number;
  termMonths: number;
  purpose: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  adminNotes?: string | null;
  userId: number;
  user?: Pick<User, 'id' | 'name' | 'email'>;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface ApiResponse<T> {
  status: 'success' | 'error';
  data?: T;
  message?: string;
}

export const TERM_INTEREST_RATES: Record<number, number> = {
  3: 0.03,
  6: 0.06,
  12: 0.12,
};

export function calculateLoan(amount: number, termMonths: number) {
  const rate = TERM_INTEREST_RATES[termMonths] ?? 0;
  const totalRepayment = amount * (1 + rate);
  const monthlyPayment = totalRepayment / termMonths;
  return { monthlyPayment, totalRepayment, interestRate: rate };
}
