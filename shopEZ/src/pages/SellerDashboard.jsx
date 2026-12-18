import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../api/axios';

const emptyForm = {
  name: '', description: '', image: '', category: '',
  price: '', sku: '', stock: '', reorderPoint: 5,
};

export default function SellerDashboard() {
  const [categories, setCategories] = useState([]);
  const [catName, setCatName] = useState('');
  const [form, setForm] = useState(emptyForm);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const loadCategories = async () => {
    const { data } = await api.get('/categories');
    setCategories(data.categories);
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const addCategory = async (e) => {
    e.preventDefault();
    try {
      await api.post('/categories', { name: catName });
      toast.success('Category added');
      setCatName('');
      loadCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add category');
    }
  };

  const addProduct = async (e) => {
    e.preventDefault();
    try {
      await api.post('/products', {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock || 0),
        reorderPoint: Number(form.reorderPoint || 5),
      });
      toast.success('Product added');
      setForm(emptyForm);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add product');
    }
  };

  return (
    <div className="container my-4" style={{ maxWidth: 700 }}>
      <h3>Seller Dashboard</h3>

      <div className="card p-3 mb-4">
        <h5>Add category</h5>
        <form onSubmit={addCategory} className="d-flex gap-2">
          <input className="form-control" placeholder="e.g. Electronics" required
            value={catName} onChange={(e) => setCatName(e.target.value)} />
          <button className="btn btn-dark">Add</button>
        </form>
        <small className="text-muted mt-2">
          Existing: {categories.length ? categories.map((c) => c.name).join(', ') : 'none yet'}
        </small>
      </div>

      <div className="card p-3">
        <h5>Add product</h5>
        <form onSubmit={addProduct}>
          <input className="form-control mb-2" placeholder="Product name" required value={form.name} onChange={set('name')} />
          <textarea className="form-control mb-2" placeholder="Description" value={form.description} onChange={set('description')} />
          <input className="form-control mb-2" placeholder="Image URL (optional)" value={form.image} onChange={set('image')} />
          <select className="form-select mb-2" required value={form.category} onChange={set('category')}>
            <option value="">Select category</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
          <div className="row g-2 mb-2">
            <div className="col"><input className="form-control" type="number" min="0" placeholder="Price" required value={form.price} onChange={set('price')} /></div>
            <div className="col"><input className="form-control" placeholder="SKU (unique)" required value={form.sku} onChange={set('sku')} /></div>
          </div>
          <div className="row g-2 mb-3">
            <div className="col"><input className="form-control" type="number" min="0" placeholder="Stock" value={form.stock} onChange={set('stock')} /></div>
            <div className="col"><input className="form-control" type="number" min="0" placeholder="Reorder point" value={form.reorderPoint} onChange={set('reorderPoint')} /></div>
          </div>
          <button className="btn btn-dark w-100">Add product</button>
        </form>
      </div>
    </div>
  );
}