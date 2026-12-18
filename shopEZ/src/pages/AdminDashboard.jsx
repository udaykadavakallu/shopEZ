import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import ReportView from '../components/ReportView';

export default function AdminDashboard() {
  const [s, setS] = useState(null);
  const [report, setReport] = useState(null);

  useEffect(() => {
    api.get('/admin/stats').then((res) => setS(res.data));
    api.get('/reports/admin').then((res) => setReport(res.data));
  }, []);

  if (!s) return <p className="text-center mt-5 text-muted">Loading...</p>;

  const cards = [
    ['Customers', s.customers],
    ['Sellers', s.sellers],
    ['Pending sellers', s.pendingSellers],
    ['Products', s.products],
  ];

  return (
    <div className="container my-4" style={{ maxWidth: 1000 }}>
      <h3 className="mb-3">Admin Dashboard</h3>
      <div className="row row-cols-2 row-cols-md-4 g-3 mb-3">
        {cards.map(([label, value]) => (
          <div className="col" key={label}>
            <div className="card p-3 h-100">
              <div className="text-muted small">{label}</div>
              <div className="fs-3 fw-bold">{value}</div>
            </div>
          </div>
        ))}
      </div>
      {s.pendingSellers > 0 && (
        <div className="alert alert-warning">
          {s.pendingSellers} seller{s.pendingSellers > 1 ? 's are' : ' is'} waiting for approval.{' '}
          <Link to="/admin/users">Review now</Link>
        </div>
      )}
      {report ? <ReportView report={report} /> : <p className="text-muted">Loading reports...</p>}
    </div>
  );
}