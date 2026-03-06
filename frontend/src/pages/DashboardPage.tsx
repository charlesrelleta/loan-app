import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getLoans } from '../api/loans';
import { useAuth } from '../context/AuthContext';
import ApplyLoanModal from '../components/ApplyLoanModal';

function StatusBadge({ status }: { status: string }) {
  return <span className={`badge badge-${status.toLowerCase()}`}>{status}</span>;
}

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [showModal, setShowModal] = useState(false);

  const {
    data: loans = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ['loans'],
    queryFn: getLoans,
  });

  const approvedLoans = loans.filter((l) => l.status === 'APPROVED');
  const approvedCount = approvedLoans.length;
  const totalBorrowed = approvedLoans.reduce((sum, l) => sum + l.amount, 0);

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Dashboard</h1>
        <div className="header-right">
          <span className="user-greeting">
            {user?.name} ({user?.role})
          </span>
          <button className="btn-secondary" onClick={logout}>
            Logout
          </button>
        </div>
      </header>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Approved Loans</div>
          <div className="stat-value">{approvedCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Borrowed</div>
          <div className="stat-value">{`$${totalBorrowed.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}</div>
        </div>
      </div>

      <div className="table-header">
        <h2>My Loans</h2>
        {user?.role === 'USER' && (
          <button onClick={() => setShowModal(true)}>Apply for Loan</button>
        )}
      </div>

      {isLoading && <p>Loading loans...</p>}
      {error && <div className="error-banner">Failed to load loans</div>}

      {!isLoading && loans.length === 0 && (
        <p className="empty-state">No loans yet. Apply for your first loan!</p>
      )}

      {loans.length > 0 && (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Amount</th>
                <th>Term</th>
                <th>Purpose</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {loans.map((loan) => (
                <tr key={loan.id}>
                  <td>{loan.id}</td>
                  <td>{`$${loan.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}</td>
                  <td>{loan.termMonths} months</td>
                  <td>{loan.purpose}</td>
                  <td>
                    <StatusBadge status={loan.status} />
                  </td>
                  <td>{new Date(loan.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && <ApplyLoanModal onClose={() => setShowModal(false)} />}
    </div>
  );
}
