import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../api/axios';

export default function AdminCategories() {
  const [cats, setCats] = useState(null);
  const [name, setName] = useState('');
  const [editing, setEditing] = useState(null);
  const [editName, setEditName] = useState('');

  const load = () => api.get('/admin/categories').then((res) => setCats(res.data.categories));

  useEffect(() => {
    load();
  }, []);

  const fail = (err, fallback) => toast.error(err.response?.data?.message || fallback);

  const add = async (e) => {
    e.preventDefault();
    try {
      await api.post('/categories', { name });
      toast.success('Category added');
      setName('');
      load();
    } catch (err) {
      fail(err, 'Could not add category');
    }
  };

  const rename = async (id) => {
    try {
      await api.put(`/admin/categories/${id}`, { name: editName });
      toast.success('Category renamed');
      setEditing(null);
      load();
    } catch (err) {
      fail(err, 'Could not rename category');
    }
  };

  const setActive = async (c, isActive) => {
    try {
      await api.put(`/admin/categories/${c._id}`, { isActive });
      load();
    } catch (err) {
      fail(err, 'Could not update category');
    }
  };

  const remove = async (c) => {
    if (!window.confirm(`Delete "${c.name}"?`)) return;
    try {
      await api.delete(`/admin/categories/${c._id}`);
      toast.success('Category deleted');
      load();
    } catch (err) {
      fail(err, 'Could not delete category');
    }
  };

  if (!cats) return <p className="text-center mt-5 text-muted">Loading...</p>;

  return (
    <div className="container my-4" style={{ maxWidth: 700 }}>
      <h3 className="mb-3">Categories</h3>

      <form onSubmit={add} className="d-flex gap-2 mb-4">
        <input className="form-control" placeholder="New category name" required
          value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn btn-dark text-nowrap">Add category</button>
      </form>

      {cats.length === 0 && <p className="text-muted">No categories yet.</p>}
      {cats.map((c) => (
        <div key={c._id} className={`card p-3 mb-2 ${c.isActive ? '' : 'bg-light'}`}>
          {editing === c._id ? (
            <div className="d-flex gap-2">
              <input className="form-control" value={editName} onChange={(e) => setEditName(e.target.value)} />
              <button className="btn btn-dark btn-sm" disabled={!editName.trim()} onClick={() => rename(c._id)}>Save</button>
              <button className="btn btn-outline-secondary btn-sm" onClick={() => setEditing(null)}>Cancel</button>
            </div>
          ) : (
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
              <div>
                <b>{c.name}</b>{' '}
                {!c.isActive && <span className="badge bg-secondary">Inactive</span>}
                <div className="text-muted small">{c.productCount} product{c.productCount === 1 ? '' : 's'}</div>
              </div>
              <div className="d-flex gap-1">
                <button className="btn btn-outline-dark btn-sm" onClick={() => { setEditing(c._id); setEditName(c.name); }}>Rename</button>
                <button className="btn btn-outline-dark btn-sm" onClick={() => setActive(c, !c.isActive)}>
                  {c.isActive ? 'Deactivate' : 'Activate'}
                </button>
                <button className="btn btn-outline-danger btn-sm" disabled={c.productCount > 0}
                  title={c.productCount > 0 ? 'Has products. Deactivate instead.' : ''}
                  onClick={() => remove(c)}>
                  Delete
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
      <p className="text-muted small mt-3">
        Deactivating hides a category from the shop filter and from new products. Products already in it stay visible.
      </p>
    </div>
  );
}