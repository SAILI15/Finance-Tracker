import { useEffect, useState } from 'react';
import { reportApi } from '../api/endpoints';
import StatCard from '../components/common/StatCard';
import EmptyState from '../components/common/EmptyState';
import { formatCurrency } from '../utils/format';

const currentMonth = () => new Date().toISOString().slice(0, 7);

export default function Reports() {
  const [month, setMonth] = useState(currentMonth());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    reportApi.monthly(month).then(({ data }) => setData(data.data)).finally(() => setLoading(false));
  }, [month]);

  const maxCategory = data?.categoryBreakdown?.[0]?.total || 1;

  return (
    <>
      <div className="page-header">
        <h1>Reports & Analytics</h1>
      </div>

      <div className="report-section">
        <h3>Monthly Summary</h3>
        <input type="month" className="select-input" value={month} onChange={(e) => setMonth(e.target.value)} />

        {loading || !data ? (
          <p style={{ marginTop: 20 }}>Loading...</p>
        ) : (
          <>
            <div className="dashboard-grid" style={{ padding: '20px 0 0' }}>
              <StatCard label="Total Income" value={formatCurrency(data.income)} />
              <StatCard label="Total Expenses" value={formatCurrency(data.expenses)} />
              <StatCard label="Savings" value={formatCurrency(data.savings)} />
              <StatCard label="Savings Rate" value={`${data.savingsRate}%`} />
            </div>

            <div className="dashboard-section" style={{ marginTop: 20 }}>
              <h3>Expenses by Category</h3>
              {data.categoryBreakdown.length === 0 ? (
                <EmptyState message="No expenses this month" />
              ) : (
                data.categoryBreakdown.map((c) => (
                  <div className="bar-row" key={c.category}>
                    <span className="bar-label">{c.category}</span>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${(c.total / maxCategory) * 100}%` }} />
                    </div>
                    <span className="bar-value">{formatCurrency(c.total)}</span>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}
