import client from './client';
import type { ApiResponse, Loan } from '../types';

export async function getLoans() {
  const res = await client.get<ApiResponse<Loan[]>>('/loans');
  return res.data.data!;
}

export async function createLoan(data: { amount: number; termMonths: number; purpose: string }) {
  const res = await client.post<ApiResponse<Loan>>('/loans', data);
  return res.data.data!;
}
