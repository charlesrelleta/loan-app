import { describe, it, expect } from 'vitest';
import { calculateLoan, TERM_INTEREST_RATES } from '../types';

describe('calculateLoan', () => {
  it('calculates 3-month loan at 3% interest', () => {
    const result = calculateLoan(10000, 3);
    expect(result.interestRate).toBe(0.03);
    expect(result.totalRepayment).toBeCloseTo(10300, 2);
    expect(result.monthlyPayment).toBeCloseTo(3433.33, 2);
  });

  it('calculates 6-month loan at 6% interest', () => {
    const result = calculateLoan(10000, 6);
    expect(result.interestRate).toBe(0.06);
    expect(result.totalRepayment).toBeCloseTo(10600, 2);
    expect(result.monthlyPayment).toBeCloseTo(1766.67, 2);
  });

  it('calculates 12-month loan at 12% interest', () => {
    const result = calculateLoan(10000, 12);
    expect(result.interestRate).toBe(0.12);
    expect(result.totalRepayment).toBeCloseTo(11200, 2);
    expect(result.monthlyPayment).toBeCloseTo(933.33, 2);
  });

  it('handles zero amount', () => {
    const result = calculateLoan(0, 3);
    expect(result.totalRepayment).toBe(0);
    expect(result.monthlyPayment).toBe(0);
  });

  it('has correct term-to-interest mappings', () => {
    expect(TERM_INTEREST_RATES[3]).toBe(0.03);
    expect(TERM_INTEREST_RATES[6]).toBe(0.06);
    expect(TERM_INTEREST_RATES[12]).toBe(0.12);
  });
});
