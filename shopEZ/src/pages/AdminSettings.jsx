import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../api/axios';
import { useSite } from '../context/SiteContext';

const emptyBanner = { title: '', subtitle: '', image: '', link: '' };

export default function AdminSettings() {
  const { refresh } = useSite();
  const [s, setS] = useState(null);
  const [banners, setBanners] = useState(null);
  const [form, setForm] = useState(emptyBanner);
  const setF = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const loadBanners = () => api.get('/admin/banners').then((res) => setBanners(res.data.banners));

  useEffect(() => {
    api.get('/admin/settings').then((res) => setS(res.data.settings));
    loadBanners();
  }, []);

  const fail = (err, fallback) => toast.error(err.response?.data?.message || fallback);

  const saveSettings = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/admin/settings', {
        storeName: s.storeName,
        tagline: s.tagline,
        announcement: s.announcement,
        commissionRate: Number(s.commissionRate),
        requireSellerApproval: s.requireSellerApproval,
      });
      setS(data.settings);
      toast.success('Settings saved');
      refresh();
    } catch (err) {
      fail(err, 'Could not save settings');
    }
  };

  const addBanner = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/banners', form);
      toast.success('Banner added');
      setForm(emptyBanner);
      loadBanners();
      refresh();
    } catch (err) {
      fail(err, 'Could not add banner');
    }
  };

  const toggleBanner = async (b) => {
    try {
      await api.put(`/admin/banners/${b._id}`, { isActive: !b.isActive });
      loadBanners();
      refresh();
    } catch (err) {
      fail(err, 'Could not update banner');
    }
  };

  const deleteBanner = async (b) => {
    if (!window.confirm(`Delete banner "${b.title}"?`)) return;
    try {
      await api.delete(`/admin/banners/${b._id}`);
      toast.success('Banner deleted');
      loadBanners();
      refresh();
    } catch (err) {
      fail(err, 'Could not delete banner');
    }
  };

  if (!s || !banners) return <p className="text-center mt-5 text-muted">Loading...</p>;

  return (
    <div className="container my-4" style={{ maxWidth: 700 }}>
      <h3 className="mb-3">Platform settings</h3>

      <form onSubmit={saveSettings} className="card p-3 mb-4">
        <label className="small text-muted">Store name</label>
        <input className="form-control mb-2" required value={s.storeName}
          onChange={(e) => setS({ ...s, storeName: e.target.value })} />
        <label className="small text-muted">Tagline</label>
        <input className="form-control mb-2" value={s.tagline}
          onChange={(e) => setS({ ...s, tagline: e.target.value })} />
        <label className="small text-muted">Announcement (shown at the top of every page, leave empty to hide)</label>
        <input className="form-control mb-2" value={s.announcement}
          onChange={(e) => setS({ ...s, announcement: e.target.value })} />
        <label className="small text-muted">Default commission rate (%)</label>
        <input className="form-control mb-2" type="number" min="0" max="100" step="0.5" required
          value={s.commissionRate}
          onChange={(e) => setS({ ...s, commissionRate: e.target.value })} />
        <div className="form-check mb-3">
          <input className="form-check-input" type="checkbox" id="approval"
            checked={s.requireSellerApproval}
            onChange={(e) => setS({ ...s, requireSellerApproval: e.target.checked })} />
          <label className="form-check-label" htmlFor="approval">
            Sellers must be approved before they can list products
          </label>
        </div>
        <button className="btn btn-dark align-self-start">Save settings</button>
      </form>

      <h4 className="mb-3">Home page banners</h4>
      <form onSubmit={addBanner} className="card p-3 mb-3">
        <input className="form-control mb-2" placeholder="Title" required value={form.title} onChange={setF('title')} />
        <input className="form-control mb-2" placeholder="Subtitle (optional)" value={form.subtitle} onChange={setF('subtitle')} />
        <input className="form-control mb-2" placeholder="Image URL, starting with https:// (optional)" value={form.image} onChange={setF('image')} />
        <input className="form-control mb-2" placeholder="Link when clicked, e.g. /wishlist or https://... (optional)" value={form.link} onChange={setF('link')} />
        <button className="btn btn-dark align-self-start">Add banner</button>
      </form>

      {banners.length === 0 && <p className="text-muted">No banners yet.</p>}
      {banners.map((b) => (
        <div key={b._id} className={`card p-2 px-3 mb-2 ${b.isActive ? '' : 'bg-light'}`}>
          <div className="d-flex gap-3 align-items-center">
            {b.image ? (
              <img src={b.image} alt="" style={{ width: 80, height: 48, objectFit: 'cover' }} className="rounded" />
            ) : (
              <div className="bg-secondary-subtle rounded" style={{ width: 80, height: 48 }} />
            )}
            <div className="flex-grow-1">
              <b>{b.title}</b>{' '}
              {!b.isActive && <span className="badge bg-secondary">Hidden</span>}
              <div className="text-muted small">{b.subtitle}{b.link ? ` · ${b.link}` : ''}</div>
            </div>
            <div className="d-flex gap-1">
              <button className="btn btn-outline-dark btn-sm" onClick={() => toggleBanner(b)}>
                {b.isActive ? 'Hide' : 'Show'}
              </button>
              <button className="btn btn-outline-danger btn-sm" onClick={() => deleteBanner(b)}>Delete</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}