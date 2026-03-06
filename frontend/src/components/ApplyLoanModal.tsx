import { useState } from 'react';
import type { FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createLoan } from '../api/loans';
import { calculateLoan, TERM_INTEREST_RATES } from '../types';

interface Props {
  onClose: () => void;
}

const TERMS = Object.keys(TERM_INTEREST_RATES).map(Number);

export default function ApplyLoanModal({ onClose }: Props) {
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState('');
  const [termMonths, setTermMonths] = useState(TERMS[0]);
  const [purpose, setPurpose] = useState('');

  const parsedAmount = parseFloat(amount) || 0;
  const { monthlyPayment, totalRepayment, interestRate } = calculateLoan(parsedAmount, termMonths);

  const mutation = useMutation({
    mutationFn: createLoan,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['loans'] });
      onClose();
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (parsedAmount <= 0) return;
    mutation.mutate({ amount: parsedAmount, termMonths, purpose });
  };

  const errorMessage =
    mutation.error instanceof Error
      ? (mutation.error as any).response?.data?.message || mutation.error.message
      : '';

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Apply for Loan</h2>
          <button className="modal-close" onClick={onClose} type="button">
            &times;
          </button>
        </div>

        {errorMessage && <div className="error-banner">{errorMessage}</div>}

        <form onSubmit={handleSubmit}>
          <label htmlFor="loan-amount">Loan Amount</label>
          <input
            id="loan-amount"
            type="number"
            min="1"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            placeholder="Enter amount"
          />

          <label htmlFor="loan-term">Loan Term</label>
          <select
            id="loan-term"
            value={termMonths}
            onChange={(e) => setTermMonths(Number(e.target.value))}
          >
            {TERMS.map((t) => (
              <option key={t} value={t}>
                {t} months ({(TERM_INTEREST_RATES[t] * 100).toFixed(0)}% interest)
              </option>
            ))}
          </select>

          <label htmlFor="loan-purpose">Purpose</label>
          <textarea
            id="loan-purpose"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            required
            placeholder="Describe the purpose of this loan"
            rows={3}
          />

          {parsedAmount > 0 && (
            <div className="loan-summary">
              <h3>Loan Summary</h3>
              <div className="summary-row">
                <span>Interest Rate</span>
                <span>{`${(interestRate * 100).toFixed(0)}%`}</span>
              </div>
              <div className="summary-row">
                <span>Monthly Payment</span>
                <span>{`$${monthlyPayment.toFixed(2)}`}</span>
              </div>
              <div className="summary-row">
                <span>Total Repayment</span>
                <span>{`$${totalRepayment.toFixed(2)}`}</span>
              </div>
            </div>
          )}

          <button type="submit" disabled={mutation.isPending || parsedAmount <= 0}>
            {mutation.isPending ? 'Submitting...' : 'Submit Application'}
          </button>
        </form>
      </div>
    </div>
  );
}
