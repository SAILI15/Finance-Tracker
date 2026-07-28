import { useEffect, useState } from 'react';
import { dashboardApi } from '../api/endpoints';
import StatCard from '../components/common/StatCard';
import EmptyState from '../components/common/EmptyState';
import { formatCurrency, formatDate } from '../utils/format';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi
      .summary()
      .then(({ data }) => setData(data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p style={{ padding: 40 }}>Loading dashboard...</p>;
  if (!data) return <EmptyState message="Could not load dashboard" />;

  return (
    <>
      <div className="page-header">
        <h1>Dashboard</h1>
      </div>

      <div className="dashboard-grid">
        <StatCard label="Total Balance" value={formatCurrency(data.totalBalance)} />
        <StatCard label="Monthly Income" value={formatCurrency(data.monthlyIncome)} />
        <StatCard label="Monthly Expenses" value={formatCurrency(data.monthlyExpenses)} />
        <StatCard label="Savings This Month" value={formatCurrency(data.savings)} />
        <StatCard label="Upcoming EMIs" value={data.upcomingEMIs} />
        <StatCard label="Overdue Payments" value={data.overduePayments} />
        <StatCard
          label="Finance Health Score"
          value={`${data.financeHealthScore.score}/100`}
          sublabel={`${data.financeHealthScore.label} - estimate only`}
        />
      </div>

      <div className="dashboard-sections">
        <div className="dashboard-section">
          <h3>Upcoming Payments</h3>
          {data.upcomingPayments.length === 0 ? (
            <EmptyState message="No upcoming payments" />
          ) : (
            data.upcomingPayments.map((p) => (
              <div className="data-item" key={p._id}>
                <div className="data-item-info">
                  <h4>{p.loanType} - {p.bankName}</h4>
                  <p>Due: {formatDate(p.nextDueDate)}</p>
                </div>
                <div className="data-item-amount">{formatCurrency(p.emiAmount)}</div>
              </div>
            ))
          )}
        </div>

        <div className="dashboard-section">
          <h3>Recent Transactions</h3>
          {data.recentTransactions.length === 0 ? (
            <EmptyState message="No recent transactions" />
          ) : (
            data.recentTransactions.map((t) => (
              <div className="data-item" key={t._id}>
                <div className="data-item-info">
                  <h4>{t.category}</h4>
                  <p>{t.description} - {formatDate(t.date)}</p>
                </div>
                <div className={`data-item-amount ${t.type === 'expense' ? 'text-danger' : 'text-success'}`}>
                  {t.type === 'expense' ? '-' : '+'}
                  {formatCurrency(t.amount)}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}
