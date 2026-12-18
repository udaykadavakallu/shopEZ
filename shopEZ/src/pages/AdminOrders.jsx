import { useEffect, useState } from 'react';
import api from '../api/axios';

const statuses = [
  '', 'placed', 'confirmed', 'packed', 'out_for_delivery', 'delivered',
  'cancelled', 'return_requested', 'return_approved', 'returned',
];

export default function AdminOrders() {
  const [orders, setOrders] = useState(null);
  const [status, setStatus] = useState('');

  useEffect(() => {
    api
      .get('/admin/orders', { params: status ? { status } : {} })
      .then((res) => setOrders(res.data.orders));
  }, [status]);

  return (
    <div className="container my-4" style={{ maxWidth: 1000 }}>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="mb-0">All orders</h3>
        <select className="form-select" style={{ width: 200 }} value={status} onChange={(e) => setStatus(e.target.value)}>
          {statuses.map((s) => (
            <option key={s || 'all'} value={s}>{s ? s.replaceAll('_', ' ') : 'All statuses'}</option>
          ))}
        </select>
      </div>

      {!orders ? (
        <p className="text-muted">Loading...</p>
      ) : orders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Order</th>
                <th>Date</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id}>
                  <td>#{o._id.slice(-6).toUpperCase()}</td>
                  <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                  <td>{o.customer?.name}</td>
                  <td>{o.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}</td>
                  <td>₹{o.totalAmount}</td>
                  <td><span className="badge bg-secondary">{o.status.replaceAll('_', ' ')}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}