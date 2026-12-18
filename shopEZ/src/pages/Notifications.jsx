import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function Notifications() {
  const navigate = useNavigate();
  const [items, setItems] = useState(null);

  useEffect(() => {
    api.get('/notifications').then((res) => setItems(res.data.notifications));
  }, []);

  const openItem = async (n) => {
    if (!n.read) {
      await api.put(`/notifications/${n._id}/read`).catch(() => {});
      setItems((prev) => prev.map((x) => (x._id === n._id ? { ...x, read: true } : x)));
    }
    if (n.link) navigate(n.link);
  };

  const markAll = async () => {
    await api.put('/notifications/read-all').catch(() => {});
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  if (!items) return <p className="text-center mt-5 text-muted">Loading...</p>;

  return (
    <div className="container my-4" style={{ maxWidth: 700 }}>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="mb-0">Notifications</h3>
        {items.some((n) => !n.read) && (
          <button className="btn btn-outline-dark btn-sm" onClick={markAll}>
            Mark all read
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <p className="text-muted">No notifications yet.</p>
      ) : (
        items.map((n) => (
          <button
            key={n._id}
            type="button"
            className={`card p-3 mb-2 w-100 text-start ${n.read ? '' : 'border-dark'}`}
            onClick={() => openItem(n)}
          >
            <div className={n.read ? '' : 'fw-semibold'}>{n.message}</div>
            <div className="text-muted small">{new Date(n.createdAt).toLocaleString()}</div>
          </button>
        ))
      )}
      <p className="text-muted small mt-3">Showing your 30 most recent notifications.</p>
    </div>
  );
}