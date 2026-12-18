import { useEffect, useState } from 'react';
import api from '../api/axios';

const money = (n) =>
  `${n < 0 ? '-' : ''}₹${Math.abs(n).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

const orderNo = (id) => `#${String(id).slice(-6).toUpperCase()}`;

export default function SellerEarnings() {
  const [d, setD] = useState(null);

  useEffect(() => {
    api.get('/earnings/seller').then((res) => setD(res.data));
  }, []);

  if (!d) return <p className="text-center mt-5 text-muted">Loading...</p>;

  const cards = [
    ['Available for payout', money(d.available), 'text-success'],
    ['Already paid out', money(d.paid), ''],
    ['Total sales', money(d.gross), ''],
    ['Commission deducted', money(d.commission), ''],
  ];

  return (
    <div className="container my-4" style={{ maxWidth: 1000 }}>
      <h3 className="mb-3">Earnings</h3>

      <div className="row row-cols-2 row-cols-md-4 g-3 mb-2">
        {cards.map(([label, value, cls]) => (
          <div className="col" key={label}>
            <div className="card p-3 h-100">
              <div className="text-muted small">{label}</div>
              <div className={`fs-4 fw-bold ${cls}`}>{value}</div>
            </div>
          </div>
        ))}
      </div>
      <p className="text-muted small">
        You are credited when an order is delivered. If a return is collected, that amount is taken
        back. The platform commission is deducted from each sale.
      </p>

      <h5 className="mt-4">Recent activity</h5>
      {d.entries.length === 0 ? (
        <p className="text-muted">No earnings yet. They appear once your orders are delivered.</p>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Date</th>
                <th>Order</th>
                <th>Type</th>
                <th>Sale</th>
                <th>Commission</th>
                <th>You earn</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {d.entries.map((e) => (
                <tr key={e._id}>
                  <td>{new Date(e.createdAt).toLocaleDateString()}</td>
                  <td>{orderNo(e.order)}</td>
                  <td>
                    <span className={`badge bg-${e.kind === 'sale' ? 'success' : 'warning text-dark'}`}>
                      {e.kind === 'sale' ? 'Sale' : 'Return'}
                    </span>
                  </td>
                  <td>{money(e.gross)}</td>
                  <td>{money(e.commission)} <span className="text-muted small">({e.commissionRate}%)</span></td>
                  <td className={e.net < 0 ? 'text-danger fw-bold' : 'fw-bold'}>{money(e.net)}</td>
                  <td>
                    <span className={`badge bg-${e.status === 'paid' ? 'secondary' : 'primary'}`}>
                      {e.status === 'paid' ? 'Paid' : 'Available'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h5 className="mt-4">Payouts received</h5>
      {d.payouts.length === 0 ? (
        <p className="text-muted">No payouts yet.</p>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr><th>Date</th><th>Amount</th><th>Entries</th><th>Reference</th></tr>
            </thead>
            <tbody>
              {d.payouts.map((p) => (
                <tr key={p._id}>
                  <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                  <td className="fw-bold">{money(p.amount)}</td>
                  <td>{p.entryCount}</td>
                  <td>{p.reference || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}