import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../api/axios';
import { useCart } from '../context/CartContext';

export default function ProductDetail() {
  const { id } = useParams();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/products/${id}`)
      .then((res) => setProduct(res.data.product))
      .catch(() => setError('Product not found'));
  }, [id]);

  if (error) return <p className="text-center mt-5">{error}</p>;
  if (!product) return <p className="text-center mt-5 text-muted">Loading...</p>;

  const outOfStock = product.stock === 0;

  return (
    <div className="container my-4">
      <Link to="/" className="text-decoration-none">← Back to shop</Link>
      <div className="row mt-3 g-4">
        <div className="col-md-5">
          {product.image ? (
            <img src={product.image} alt={product.name} className="img-fluid rounded" />
          ) : (
            <div
              className="bg-secondary-subtle d-flex align-items-center justify-content-center text-muted rounded"
              style={{ height: 300 }}
            >
              No image
            </div>
          )}
        </div>
        <div className="col-md-7">
          <small className="text-muted">{product.category?.name}</small>
          <h3>{product.name}</h3>
          <h4 className="my-3">₹{product.price}</h4>
          <p>{product.description || 'No description provided.'}</p>
          <p className="text-muted">
            Sold by {product.seller?.storeName || product.seller?.name} · SKU {product.sku}
          </p>
          <p>
            {outOfStock ? (
              <span className="badge bg-danger">Out of stock</span>
            ) : (
              <span className="badge bg-success">{product.stock} in stock</span>
            )}
          </p>
          <div className="d-flex gap-2" style={{ maxWidth: 280 }}>
            <input
              className="form-control"
              type="number"
              min="1"
              max={product.stock}
              value={qty}
              disabled={outOfStock}
              onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
            />
            <button
              className="btn btn-dark text-nowrap"
              disabled={outOfStock}
              onClick={() => {
                addItem(product, qty);
                toast.success('Added to cart');
              }}
            >
              Add to cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}