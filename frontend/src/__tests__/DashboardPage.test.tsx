import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DashboardPage from '../pages/DashboardPage';
import { renderWithProviders } from '../test/helpers';
import * as authApi from '../api/auth';
import * as loansApi from '../api/loans';
import type { Loan } from '../types';

vi.mock('../api/auth');
vi.mock('../api/loans');

const mockedGetMe = vi.mocked(authApi.getMe);
const mockedGetLoans = vi.mocked(loansApi.getLoans);
const mockedCreateLoan = vi.mocked(loansApi.createLoan);

const mockUser = { id: 1, name: 'John Doe', email: 'john@test.com', role: 'USER' as const };

const mockLoans: Loan[] = [
  {
    id: 1,
    amount: 5000,
    termMonths: 6,
    purpose: 'Home repair',
    status: 'APPROVED',
    userId: 1,
    createdAt: '2024-01-15T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 4,
    amount: 3000,
    termMonths: 3,
    purpose: 'Car repair',
    status: 'PENDING',
    userId: 1,
    createdAt: '2024-02-01T00:00:00Z',
    updatedAt: '2024-02-01T00:00:00Z',
  },
  {
    id: 5,
    amount: 2000,
    termMonths: 12,
    purpose: 'Education',
    status: 'APPROVED',
    userId: 1,
    createdAt: '2024-03-01T00:00:00Z',
    updatedAt: '2024-03-01T00:00:00Z',
  },
];

describe('DashboardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.setItem('token', 'fake-token');
    mockedGetMe.mockResolvedValue(mockUser);
    mockedGetLoans.mockResolvedValue(mockLoans);
  });

  it('displays user name and role', async () => {
    renderWithProviders(<DashboardPage />);

    await waitFor(() => {
      expect(screen.getByText(/John Doe/)).toBeInTheDocument();
      expect(screen.getByText(/USER/)).toBeInTheDocument();
    });
  });

  it('shows approved loans count in the stats panel', async () => {
    renderWithProviders(<DashboardPage />);

    await waitFor(() => {
      expect(screen.getByText('Home repair')).toBeInTheDocument();
    });

    const approvedCard = screen.getByText('Approved Loans').closest('.stat-card') as HTMLElement;
    expect(within(approvedCard).getByText('2')).toBeInTheDocument();
  });

  it('shows total borrowed amount in the stats panel', async () => {
    renderWithProviders(<DashboardPage />);

    await waitFor(() => {
      expect(screen.getByText('Home repair')).toBeInTheDocument();
    });

    const borrowedCard = screen.getByText('Total Borrowed').closest('.stat-card') as HTMLElement;
    expect(within(borrowedCard).getByText(/\$7[,.]?000\.00/)).toBeInTheDocument();
  });

  it('renders loans table with all loans', async () => {
    renderWithProviders(<DashboardPage />);

    await waitFor(() => {
      expect(screen.getByText('Home repair')).toBeInTheDocument();
    });

    expect(screen.getByText('Car repair')).toBeInTheDocument();
    expect(screen.getByText('Education')).toBeInTheDocument();
  });

  it('displays status badges for each loan', async () => {
    renderWithProviders(<DashboardPage />);

    await waitFor(() => {
      expect(screen.getByText('Home repair')).toBeInTheDocument();
    });

    const approved = screen.getAllByText('APPROVED');
    expect(approved).toHaveLength(2);
    expect(screen.getByText('PENDING')).toBeInTheDocument();
  });

  it('shows empty state when no loans', async () => {
    mockedGetLoans.mockResolvedValue([]);
    renderWithProviders(<DashboardPage />);

    await waitFor(() => {
      expect(screen.getByText(/no loans yet/i)).toBeInTheDocument();
    });
  });

  it('shows Apply for Loan button for USER role', async () => {
    renderWithProviders(<DashboardPage />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /apply for loan/i })).toBeInTheDocument();
    });
  });

  it('opens loan application modal', async () => {
    const user = userEvent.setup();
    renderWithProviders(<DashboardPage />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /apply for loan/i })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /apply for loan/i }));

    expect(screen.getByRole('heading', { name: /apply for loan/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/loan amount/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/loan term/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/purpose/i)).toBeInTheDocument();
  });

  it('calculates monthly payment and total repayment in modal', async () => {
    const user = userEvent.setup();
    renderWithProviders(<DashboardPage />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /apply for loan/i })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /apply for loan/i }));
    await user.type(screen.getByLabelText(/loan amount/i), '10000');

    await waitFor(() => {
      const summary = screen.getByText('Loan Summary').closest('.loan-summary') as HTMLElement;
      expect(within(summary).getByText('$10300.00')).toBeInTheDocument();
      expect(within(summary).getByText('$3433.33')).toBeInTheDocument();
    });
  });

  it('submits loan application', async () => {
    const user = userEvent.setup();
    mockedCreateLoan.mockResolvedValue({
      id: 10,
      amount: 5000,
      termMonths: 3,
      purpose: 'Business',
      status: 'PENDING',
      userId: 1,
      createdAt: '2024-04-01T00:00:00Z',
      updatedAt: '2024-04-01T00:00:00Z',
    });

    renderWithProviders(<DashboardPage />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /apply for loan/i })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /apply for loan/i }));
    await user.type(screen.getByLabelText(/loan amount/i), '5000');
    await user.type(screen.getByLabelText(/purpose/i), 'Business');
    await user.click(screen.getByRole('button', { name: /submit application/i }));

    await waitFor(() => {
      expect(mockedCreateLoan).toHaveBeenCalled();
      expect(mockedCreateLoan.mock.calls[0][0]).toEqual({
        amount: 5000,
        termMonths: 3,
        purpose: 'Business',
      });
    });
  });

  it('has a logout button', async () => {
    renderWithProviders(<DashboardPage />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /logout/i })).toBeInTheDocument();
    });
  });
});
