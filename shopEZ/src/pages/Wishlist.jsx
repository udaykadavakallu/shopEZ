import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../api/axios';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function Wishlist() {
  const { addItem } = useCart();
  const { toggle } = useWishlist();
  const [products, setProducts] = useState(null);

  useEffect(() => {
    api.get('/account/wishlist').then((res) => setProducts(res.data.products));
  }, []);

  const remove = async (id) => {
    const result = await toggle(id);
    if (result === false) setProducts((prev) => prev.filter((p) => p._id !== id));
  };

  if (!products) return <p className="text-center mt-5 text-muted">Loading...</p>;
  if (products.length === 0) {
    return (
      <div className="container text-center mt-5">
        <h4>Your wishlist is empty</h4>
        <Link to="/" className="btn btn-dark mt-3">Browse products</Link>
      </div>
    );
  }

  return (
    <div className="container my-4">
      <h3 className="mb-3">My wishlist</h3>
      <div className="row row-cols-2 row-cols-md-4 g-3">
        {products.map((p) => (
          <div className="col" key={p._id}>
            <div className="card h-100">
              {p.image ? (
                <img src={p.image} alt={p.name} className="card-img-top"
                  style={{ height: 160, objectFit: 'cover' }} />
              ) : (
                <div className="bg-secondary-subtle d-flex align-items-center justify-content-center text-muted"
                  style={{ height: 160 }}>No image</div>
              )}
              <div className="card-body d-flex flex-column">
                <small className="text-muted">{p.category?.name}</small>
                <Link to={`/product/${p._id}`} className="text-dark text-decoration-none">
                  <h6 className="card-title mt-1">{p.name}</h6>
                </Link>
                <div className="fw-bold mb-2">₹{p.price}</div>
                <div className="mt-auto d-flex gap-1">
                  <button
                    className="btn btn-dark btn-sm flex-grow-1"
                    disabled={p.stock === 0}
                    onClick={() => {
                      addItem(p, 1);
                      toast.success('Added to cart');
                    }}
                  >
                    {p.stock === 0 ? 'Out of stock' : 'Add to cart'}
                  </button>
                  <button className="btn btn-outline-danger btn-sm" onClick={() => remove(p._id)}>
                    Remove
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}