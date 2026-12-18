import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Checkout() {
  const { user } = useAuth();
  const { items, total, clearCart } = useCart();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState([]);
  const [saveIt, setSaveIt] = useState(false);
  const [addr, setAddr] = useState({
    fullName: user?.name || '', phone: '', line1: '', city: '', state: '', postalCode: '',
  });
  const set = (k) => (e) => setAddr({ ...addr, [k]: e.target.value });

  useEffect(() => {
    api
      .get('/account/profile')
      .then((res) => setSaved(res.data.user.addresses || []))
      .catch(() => setSaved([]));
  }, []);

  const fillFromSaved = (id) => {
    const a = saved.find((x) => x._id === id);
    if (!a) return;
    setAddr({
      fullName: a.fullName || '', phone: a.phone || '', line1: a.line1 || '',
      city: a.city || '', state: a.state || '', postalCode: a.postalCode || '',
    });
  };

  if (items.length === 0) {
    return (
      <div className="container text-center mt-5">
        <h4>Your cart is empty</h4>
        <Link to="/" className="btn btn-dark mt-3">Go to shop</Link>
      </div>
    );
  }

  const placeOrder = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post('/orders', {
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        shippingAddress: addr,
        paymentMethod: 'cod',
      });
      if (saveIt) {
        try {
          await api.post('/account/addresses', addr);
        } catch {
          // saving the address is optional, the order already went through
        }
      }
      clearCart();
      toast.success('Order placed!');
     navigate(`/orders/${res.data.order._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not place order');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container my-4" style={{ maxWidth: 600 }}>
      <h3 className="mb-3">Checkout</h3>
      <form onSubmit={placeOrder}>
        {saved.length > 0 && (
          <select className="form-select mb-3" defaultValue="" onChange={(e) => fillFromSaved(e.target.value)}>
            <option value="">Use a saved address...</option>
            {saved.map((a) => (
              <option key={a._id} value={a._id}>
                {a.label || a.fullName} — {a.line1}, {a.city}
              </option>
            ))}
          </select>
        )}
        <input className="form-control mb-2" placeholder="Full name" required value={addr.fullName} onChange={set('fullName')} />
        <input className="form-control mb-2" placeholder="Phone" required value={addr.phone} onChange={set('phone')} />
        <input className="form-control mb-2" placeholder="Address" required value={addr.line1} onChange={set('line1')} />
        <div className="row g-2 mb-3">
          <div className="col"><input className="form-control" placeholder="City" required value={addr.city} onChange={set('city')} /></div>
          <div className="col"><input className="form-control" placeholder="State" value={addr.state} onChange={set('state')} /></div>
          <div className="col"><input className="form-control" placeholder="PIN code" required value={addr.postalCode} onChange={set('postalCode')} /></div>
        </div>
        {saved.length < 5 && (
          <div className="form-check mb-3">
            <input className="form-check-input" type="checkbox" id="saveAddr"
              checked={saveIt} onChange={(e) => setSaveIt(e.target.checked)} />
            <label className="form-check-label" htmlFor="saveAddr">
              Save this address for next time
            </label>
          </div>
        )}
        <div className="card p-3 mb-3">
          <div>Payment: <b>Cash on delivery</b></div>
          <div className="mt-1">Items: {items.reduce((s, i) => s + i.quantity, 0)}</div>
          <h5 className="mt-2 mb-0">Total: ₹{total}</h5>
        </div>
        <button className="btn btn-dark w-100" disabled={busy}>
          {busy ? 'Placing order...' : 'Place order'}
        </button>
      </form>
    </div>
  );
}