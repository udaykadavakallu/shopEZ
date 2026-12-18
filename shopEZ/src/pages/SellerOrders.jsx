import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../api/axios';

const badge = {
  placed: 'primary', confirmed: 'info', packed: 'info', out_for_delivery: 'warning',
  delivered: 'success', cancelled: 'danger', return_requested: 'warning',
  return_approved: 'warning', returned: 'secondary',
};

const actions = {
  placed: { next: 'confirmed', label: 'Confirm order' },
  confirmed: { next: 'packed', label: 'Mark as packed' },
};

export default function SellerOrders() {
  const [orders, setOrders] = useState(null);

  const load = () => api.get('/orders/seller').then((res) => setOrders(res.data.orders));

  useEffect(() => {
    load();
  }, []);

  const move = async (id, status) => {
    try {
      await api.put(`/orders/${id}/status`, { status });
      toast.success('Order updated');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update order');
    }
  };

  const decide = async (id, decision) => {
    try {
      await api.put(`/orders/${id}/return-decision`, { decision });
      toast.success(decision === 'approve' ? 'Return approved' : 'Return rejected');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update return');
    }
  };

  if (!orders) return <p className="text-center mt-5 text-muted">Loading...</p>;
  if (orders.length === 0) return <p className="text-center mt-5">No orders yet.</p>;

  return (
    <div className="container my-4" style={{ maxWidth: 800 }}>
      <h3 className="mb-3">Orders</h3>
      {orders.map((o) => {
        const a = o.shippingAddress || {};
        const act = actions[o.status];
        return (
          <div key={o._id} className="card p-3 mb-3">
            <div className="d-flex justify-content-between">
              <small className="text-muted">
                #{o._id.slice(-6).toUpperCase()} · {new Date(o.createdAt).toLocaleDateString()}
              </small>
              <span className={`badge bg-${badge[o.status] || 'secondary'}`}>
                {o.status.replaceAll('_', ' ')}
              </span>
            </div>
            <div className="mt-2">
              <b>{o.customer?.name}</b>
              <div className="text-muted small">
                {a.fullName}, {a.phone} · {a.line1}, {a.city} {a.postalCode}
              </div>
            </div>
            <ul className="mt-2 mb-2">
              {o.items.map((i, idx) => (
                <li key={idx}>{i.name} × {i.quantity} — ₹{i.price * i.quantity}</li>
              ))}
            </ul>

            {o.status === 'return_requested' && (
              <div className="alert alert-warning py-2">
                <div><b>Return requested.</b> Reason: {o.returnReason}</div>
                <div className="d-flex gap-2 mt-2">
                  <button className="btn btn-success btn-sm" onClick={() => decide(o._id, 'approve')}>
                    Approve return
                  </button>
                  <button className="btn btn-outline-danger btn-sm" onClick={() => decide(o._id, 'reject')}>
                    Reject
                  </button>
                </div>
              </div>
            )}

            {o.status === 'return_approved' && (
              <div className="alert alert-info py-2 small">
                Return approved. Waiting for a delivery partner to collect it.
              </div>
            )}

            <div className="d-flex justify-content-between align-items-center">
              <span className="fw-bold">Your total: ₹{o.sellerTotal}</span>
              {act && (
                <button className="btn btn-dark btn-sm" onClick={() => move(o._id, act.next)}>
                  {act.label}
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}