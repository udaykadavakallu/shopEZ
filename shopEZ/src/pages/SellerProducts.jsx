import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../api/axios';

export default function SellerProducts() {
  const [products, setProducts] = useState(null);
  const [categories, setCategories] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const load = () => api.get('/inventory').then((res) => setProducts(res.data.products));

  useEffect(() => {
    load();
    api.get('/categories').then((res) => setCategories(res.data.categories));
  }, []);

  const startEdit = (p) => {
    setEditing(p._id);
    setForm({
      name: p.name,
      description: p.description || '',
      image: p.image || '',
      category: p.category?._id || '',
      price: p.price,
      reorderPoint: p.reorderPoint,
    });
  };

  const save = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/products/${editing}`, {
        ...form,
        price: Number(form.price),
        reorderPoint: Number(form.reorderPoint),
      });
      toast.success('Product updated');
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update product');
    }
  };

  const setActive = async (p, isActive) => {
    if (!isActive && !window.confirm(`Archive "${p.name}"? Customers will no longer see it.`)) return;
    try {
      await api.put(`/products/${p._id}`, { isActive });
      toast.success(isActive ? 'Product restored' : 'Product archived');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update product');
    }
  };

  if (!products) return <p className="text-center mt-5 text-muted">Loading...</p>;

  return (
    <div className="container my-4" style={{ maxWidth: 800 }}>
      <h3 className="mb-1">My products</h3>
      <p className="text-muted small">
        To change stock, use the Inventory page. Archived products are hidden from the shop.
      </p>
      {products.length === 0 && <p>No products yet. Add one from the Dashboard.</p>}

      {products.map((p) =>
        editing === p._id ? (
          <form key={p._id} onSubmit={save} className="card p-3 mb-3 border-dark">
            <input className="form-control mb-2" placeholder="Name" required value={form.name} onChange={set('name')} />
            <textarea className="form-control mb-2" placeholder="Description" value={form.description} onChange={set('description')} />
            <input className="form-control mb-2" placeholder="Image URL" value={form.image} onChange={set('image')} />
            <select className="form-select mb-2" required value={form.category} onChange={set('category')}>
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
            <div className="row g-2 mb-3">
              <div className="col">
                <label className="small text-muted">Price (₹)</label>
                <input className="form-control" type="number" min="0" required value={form.price} onChange={set('price')} />
              </div>
              <div className="col">
                <label className="small text-muted">Reorder point</label>
                <input className="form-control" type="number" min="0" required value={form.reorderPoint} onChange={set('reorderPoint')} />
              </div>
            </div>
            <div className="d-flex gap-2">
              <button className="btn btn-dark btn-sm">Save changes</button>
              <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setEditing(null)}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div key={p._id} className={`card p-3 mb-2 ${p.isActive ? '' : 'bg-light'}`}>
            <div className="d-flex gap-3 align-items-center">
              {p.image ? (
                <img src={p.image} alt={p.name} style={{ width: 64, height: 64, objectFit: 'cover' }} className="rounded" />
              ) : (
                <div className="bg-secondary-subtle rounded" style={{ width: 64, height: 64 }} />
              )}
              <div className="flex-grow-1">
                <div className="fw-bold">
                  {p.name}{' '}
                  {!p.isActive && <span className="badge bg-secondary">Archived</span>}
                </div>
                <div className="text-muted small">
                  {p.category?.name} · ₹{p.price} · Stock {p.stock} · SKU {p.sku}
                </div>
              </div>
              <div className="d-flex gap-1">
                <button className="btn btn-outline-dark btn-sm" onClick={() => startEdit(p)}>Edit</button>
                {p.isActive ? (
                  <button className="btn btn-outline-danger btn-sm" onClick={() => setActive(p, false)}>Archive</button>
                ) : (
                  <button className="btn btn-outline-success btn-sm" onClick={() => setActive(p, true)}>Restore</button>
                )}
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
}