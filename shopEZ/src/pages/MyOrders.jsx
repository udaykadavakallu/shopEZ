import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../api/axios';

const badge = {
  placed: 'primary', confirmed: 'info', packed: 'info', out_for_delivery: 'warning',
  delivered: 'success', cancelled: 'danger', return_requested: 'warning',
  return_approved: 'warning', returned: 'secondary',
};

const WEEK = 7 * 24 * 60 * 60 * 1000;

const canReturn = (o) => {
  if (o.status !== 'delivered') return false;
  if (o.statusHistory?.some((h) => h.status === 'return_rejected')) return false;
  const last = [...(o.statusHistory || [])].reverse().find((h) => h.status === 'delivered');
  const at = new Date(last?.at || o.updatedAt).getTime();
  return Date.now() - at <= WEEK;
};

export default function MyOrders() {
  const [orders, setOrders] = useState(null);
  const [returningId, setReturningId] = useState(null);
  const [reason, setReason] = useState('');

  const load = () => api.get('/orders/my').then((res) => setOrders(res.data.orders));

  useEffect(() => {
    load();
  }, []);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this order?')) return;
    try {
      await api.put(`/orders/${id}/cancel`);
      toast.success('Order cancelled');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not cancel order');
    }
  };

  const submitReturn = async (id) => {
    try {
      await api.post(`/orders/${id}/return`, { reason });
      toast.success('Return requested');
      setReturningId(null);
      setReason('');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not request return');
    }
  };

  if (!orders) return <p className="text-center mt-5 text-muted">Loading...</p>;
  if (orders.length === 0) {
    return (
      <div className="container text-center mt-5">
        <h4>No orders yet</h4>
        <Link to="/" className="btn btn-dark mt-3">Start shopping</Link>
      </div>
    );
  }

  return (
    <div className="container my-4" style={{ maxWidth: 800 }}>
      <h3 className="mb-3">My orders</h3>
      {orders.map((o) => (
        <div key={o._id} className="card p-3 mb-3">
          <div className="d-flex justify-content-between">
            <small className="text-muted">
              #{o._id.slice(-6).toUpperCase()} · {new Date(o.createdAt).toLocaleDateString()}
            </small>
            <span className={`badge bg-${badge[o.status] || 'secondary'}`}>
              {o.status.replaceAll('_', ' ')}
            </span>
          </div>
          <ul className="mt-2 mb-2">
            {o.items.map((i, idx) => (
              <li key={idx}>{i.name} × {i.quantity} — ₹{i.price * i.quantity}</li>
            ))}
          </ul>

          {o.status === 'out_for_delivery' && o.deliveryOtp && (
            <div className="alert alert-warning py-2">
              Your delivery code: <b className="fs-5">{o.deliveryOtp}</b>
              <div className="small">Give this code to the delivery partner only when you receive your order.</div>
            </div>
          )}

          {o.status === 'return_requested' && (
            <div className="alert alert-info py-2 small">
              Return requested ({o.returnReason}). Waiting for the seller to respond.
            </div>
          )}

          {o.status === 'return_approved' && !o.returnOtp && (
            <div className="alert alert-info py-2 small">
              Return approved. Waiting for a delivery partner to pick it up.
            </div>
          )}

          {o.status === 'return_approved' && o.returnOtp && (
            <div className="alert alert-warning py-2">
              Your return pickup code: <b className="fs-5">{o.returnOtp}</b>
              <div className="small">Give this code to the pickup partner only when you hand over the items.</div>
            </div>
          )}

          {o.status === 'delivered' && o.statusHistory?.some((h) => h.status === 'return_rejected') && (
            <div className="alert alert-secondary py-2 small">The seller declined your return request.</div>
          )}

          {returningId === o._id && (
            <div className="mb-2">
              <textarea
                className="form-control mb-2"
                rows={2}
                placeholder="Why are you returning this order?"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
              <div className="d-flex gap-2">
                <button className="btn btn-dark btn-sm" disabled={!reason.trim()} onClick={() => submitReturn(o._id)}>
                  Submit return request
                </button>
                <button className="btn btn-outline-secondary btn-sm" onClick={() => { setReturningId(null); setReason(''); }}>
                  Close
                </button>
              </div>
            </div>
          )}

          <div className="d-flex justify-content-between align-items-center">
            <span className="fw-bold">Total: ₹{o.totalAmount}</span>
            <div className="d-flex gap-2">
              {['placed', 'confirmed'].includes(o.status) && (
                <button className="btn btn-outline-danger btn-sm" onClick={() => cancel(o._id)}>
                  Cancel order
                </button>
              )}
              {canReturn(o) && returningId !== o._id && (
                <button className="btn btn-outline-dark btn-sm" onClick={() => setReturningId(o._id)}>
                  Return order
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}