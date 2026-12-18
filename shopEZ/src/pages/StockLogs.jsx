import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function StockLogs() {
  const [logs, setLogs] = useState(null);

  useEffect(() => {
    api.get('/reports/stock-logs').then((res) => setLogs(res.data.logs));
  }, []);

  if (!logs) return <p className="text-center mt-5 text-muted">Loading...</p>;

  return (
    <div className="container my-4" style={{ maxWidth: 1000 }}>
      <h3 className="mb-3">Stock log</h3>
      {logs.length === 0 ? (
        <p>No stock movements yet.</p>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Date</th>
                <th>Product</th>
                <th>Change</th>
                <th>Reason</th>
                <th>Balance after</th>
                <th>By</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l._id}>
                  <td>{new Date(l.createdAt).toLocaleString()}</td>
                  <td>{l.product?.name} <span className="text-muted small">{l.product?.sku}</span></td>
                  <td className={l.change > 0 ? 'text-success fw-bold' : 'text-danger fw-bold'}>
                    {l.change > 0 ? `+${l.change}` : l.change}
                  </td>
                  <td>{l.reason}</td>
                  <td>{l.balanceAfter}</td>
                  <td>{l.performedBy?.name} <span className="text-muted small">({l.performedBy?.role})</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}