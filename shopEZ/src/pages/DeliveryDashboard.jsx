import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../api/axios';

function Address({ a = {} }) {
  return (
    <div className="text-muted small">
      {a.fullName}, {a.phone} · {a.line1}, {a.city} {a.postalCode}
    </div>
  );
}

export default function DeliveryDashboard() {
  const [available, setAvailable] = useState(null);
  const [mine, setMine] = useState(null);
  const [codes, setCodes] = useState({});

  const load = async () => {
    const [a, m] = await Promise.all([api.get('/delivery/available'), api.get('/delivery/mine')]);
    setAvailable(a.data.orders);
    setMine(m.data.orders);
  };

  useEffect(() => {
    load();
  }, []);

  const claim = async (id) => {
    try {
      await api.post(`/delivery/${id}/claim`);
      toast.success('Order claimed. Ask the customer for their code on arrival.');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not claim order');
      load();
    }
  };

  const complete = async (id) => {
    try {
      await api.post(`/delivery/${id}/complete`, { otp: codes[id] });
      toast.success('Delivered!');
      setCodes({ ...codes, [id]: '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not complete delivery');
    }
  };

  if (!available || !mine) return <p className="text-center mt-5 text-muted">Loading...</p>;

  const active = mine.filter((o) => o.status === 'out_for_delivery');
  const done = mine.filter((o) => o.status !== 'out_for_delivery');

  return (
    <div className="container my-4" style={{ maxWidth: 800 }}>
      <h3 className="mb-3">Delivery Dashboard</h3>

      <h5>My active deliveries</h5>
      {active.length === 0 && <p className="text-muted">None right now.</p>}
      {active.map((o) => (
        <div key={o._id} className="card p-3 mb-3">
          <div className="d-flex justify-content-between">
            <b>#{o._id.slice(-6).toUpperCase()}</b>
            <span className="fw-bold">₹{o.totalAmount} · {o.paymentMethod === 'cod' ? 'Collect cash' : 'Paid'}</span>
          </div>
          <Address a={o.shippingAddress} />
          <div className="small mt-1">
            {o.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
          </div>
          <div className="d-flex gap-2 mt-3">
            <input
              className="form-control"
              placeholder="Customer's 6-digit code"
              maxLength={6}
              value={codes[o._id] || ''}
              onChange={(e) => setCodes({ ...codes, [o._id]: e.target.value })}
            />
            <button
              className="btn btn-success text-nowrap"
              disabled={(codes[o._id] || '').length !== 6}
              onClick={() => complete(o._id)}
            >
              Mark delivered
            </button>
          </div>
        </div>
      ))}

      <h5 className="mt-4">Available orders</h5>
      {available.length === 0 && <p className="text-muted">No packed orders waiting.</p>}
      {available.map((o) => (
        <div key={o._id} className="card p-3 mb-3">
          <div className="d-flex justify-content-between align-items-start">
            <div>
              <b>#{o._id.slice(-6).toUpperCase()}</b> · ₹{o.totalAmount}
              <Address a={o.shippingAddress} />
              <div className="small">
                {o.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
              </div>
            </div>
            <button className="btn btn-dark btn-sm" onClick={() => claim(o._id)}>Claim</button>
          </div>
        </div>
      ))}

      {done.length > 0 && (
        <>
          <h5 className="mt-4">Past deliveries</h5>
          {done.map((o) => (
            <div key={o._id} className="card p-2 px-3 mb-2 d-flex flex-row justify-content-between">
              <span>#{o._id.slice(-6).toUpperCase()} · ₹{o.totalAmount}</span>
              <span className="badge bg-success align-self-center">{o.status.replaceAll('_', ' ')}</span>
            </div>
          ))}
        </>
      )}
    </div>
  );
}