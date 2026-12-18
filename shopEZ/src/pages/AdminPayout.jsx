import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../api/axios';

const money = (n) =>
  `${n < 0 ? '-' : ''}₹${Math.abs(n).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

export default function AdminPayouts() {
  const [d, setD] = useState(null);
  const [refs, setRefs] = useState({});
  const [busyId, setBusyId] = useState(null);

  const load = () => api.get('/admin/earnings').then((res) => setD(res.data));

  useEffect(() => {
    load();
  }, []);

  const pay = async (s) => {
    if (!window.confirm(`Record a payout of ${money(s.available)} to ${s.storeName || s.name}?`)) return;
    setBusyId(s.sellerId);
    try {
      await api.post('/admin/payouts', { sellerId: s.sellerId, reference: refs[s.sellerId] || '' });
      toast.success('Payout recorded');
      setRefs({ ...refs, [s.sellerId]: '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not record payout');
      load();
    } finally {
      setBusyId(null);
    }
  };

  if (!d) return <p className="text-center mt-5 text-muted">Loading...</p>;

  const cards = [
    ['Platform commission earned', money(d.totals.commission)],
    ['Owed to sellers', money(d.totals.owed)],
    ['Paid out so far', money(d.totals.paid)],
  ];

  return (
    <div className="container my-4" style={{ maxWidth: 1100 }}>
      <h3 className="mb-3">Commissions & payouts</h3>

      <div className="row row-cols-1 row-cols-md-3 g-3 mb-2">
        {cards.map(([label, value]) => (
          <div className="col" key={label}>
            <div className="card p-3 h-100">
              <div className="text-muted small">{label}</div>
              <div className="fs-4 fw-bold">{value}</div>
            </div>
          </div>
        ))}
      </div>
      <p className="text-muted small">
        ShopEZ records payouts but does not move money. Pay the seller by bank transfer or UPI, then
        record it here with the transfer reference.
      </p>

      <h5 className="mt-4">Sellers</h5>
      {d.sellers.length === 0 ? (
        <p className="text-muted">No earnings yet. They appear once orders are delivered.</p>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Seller</th>
                <th>Sales</th>
                <th>Commission</th>
                <th>Available</th>
                <th>Paid</th>
                <th style={{ minWidth: 260 }}>Record payout</th>
              </tr>
            </thead>
            <tbody>
              {d.sellers.map((s) => (
                <tr key={s.sellerId}>
                  <td>{s.storeName || s.name}</td>
                  <td>{money(s.gross)}</td>
                  <td>{money(s.commission)}</td>
                  <td className="fw-bold">{money(s.available)}</td>
                  <td>{money(s.paid)}</td>
                  <td>
                    <div className="d-flex gap-1">
                      <input
                        className="form-control form-control-sm"
                        placeholder="Reference (optional)"
                        value={refs[s.sellerId] || ''}
                        onChange={(e) => setRefs({ ...refs, [s.sellerId]: e.target.value })}
                      />
                      <button
                        className="btn btn-dark btn-sm text-nowrap"
                        disabled={s.available <= 0 || busyId === s.sellerId}
                        onClick={() => pay(s)}
                      >
                        Mark as paid
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h5 className="mt-4">Payout history</h5>
      {d.payouts.length === 0 ? (
        <p className="text-muted">No payouts recorded yet.</p>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr><th>Date</th><th>Seller</th><th>Amount</th><th>Entries</th><th>Reference</th></tr>
            </thead>
            <tbody>
              {d.payouts.map((p) => (
                <tr key={p._id}>
                  <td>{new Date(p.createdAt).toLocaleString()}</td>
                  <td>{p.seller?.storeName || p.seller?.name}</td>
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