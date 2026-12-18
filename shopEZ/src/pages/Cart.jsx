import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { items, setQuantity, removeItem, total } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="container text-center mt-5">
        <h4>Your cart is empty</h4>
        <Link to="/" className="btn btn-dark mt-3">Continue shopping</Link>
      </div>
    );
  }

  return (
    <div className="container my-4" style={{ maxWidth: 800 }}>
      <h3 className="mb-3">Your cart</h3>
      {items.map((i) => (
        <div key={i.productId} className="card p-3 mb-2">
          <div className="d-flex justify-content-between align-items-center gap-2">
            <div>
              <div className="fw-bold">{i.name}</div>
              <div className="text-muted">₹{i.price}</div>
            </div>
            <div className="d-flex align-items-center gap-2">
              <input
                className="form-control"
                style={{ width: 80 }}
                type="number"
                min="1"
                max={i.stock}
                value={i.quantity}
                onChange={(e) => setQuantity(i.productId, Number(e.target.value) || 1)}
              />
              <div style={{ width: 80 }} className="text-end">₹{i.price * i.quantity}</div>
              <button className="btn btn-outline-danger btn-sm" onClick={() => removeItem(i.productId)}>
                Remove
              </button>
            </div>
          </div>
        </div>
      ))}
      <div className="d-flex justify-content-between align-items-center mt-3">
        <h5>Total: ₹{total}</h5>
        <button className="btn btn-dark" onClick={() => navigate('/checkout')}>
          Proceed to checkout
        </button>
      </div>
    </div>
  );
}