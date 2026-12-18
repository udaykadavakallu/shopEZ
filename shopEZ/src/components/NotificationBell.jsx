import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function NotificationBell() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const boxRef = useRef(null);

  // Check for new notifications every 30 seconds
  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    const poll = () =>
      api
        .get('/notifications/unread-count')
        .then((res) => {
          if (active) setUnread(res.data.unread);
        })
        .catch(() => {});
    poll();
    const timer = setInterval(poll, 30000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [user?.id]);

  // Close the dropdown when clicking elsewhere
  useEffect(() => {
    const onClick = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const toggle = async () => {
    const next = !open;
    setOpen(next);
    if (next) {
      try {
        const { data } = await api.get('/notifications');
        setItems(data.notifications.slice(0, 6));
        setUnread(data.unread);
      } catch {
        // keep whatever we had
      }
    }
  };

  const openItem = async (n) => {
    setOpen(false);
    if (!n.read) {
      await api.put(`/notifications/${n._id}/read`).catch(() => {});
      setUnread((u) => Math.max(0, u - 1));
    }
    if (n.link) navigate(n.link);
  };

  const markAll = async () => {
    await api.put('/notifications/read-all').catch(() => {});
    setUnread(0);
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  if (!user) return null;

  return (
    <div className="position-relative" ref={boxRef}>
      <button
        type="button"
        className="icon-btn position-relative"
        aria-label="Notifications"
        onClick={toggle}
      >
        ☰
        {unread > 0 && (
          <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          className="card shadow position-absolute end-0 mt-2 text-dark"
          style={{ width: 320, zIndex: 1050 }}
        >
          <div className="d-flex justify-content-between align-items-center p-2 border-bottom">
            <b>Notifications</b>
            {unread > 0 && (
              <button className="btn btn-link btn-sm p-0" onClick={markAll}>
                Mark all read
              </button>
            )}
          </div>
          {items.length === 0 ? (
            <div className="p-3 text-muted small">Nothing yet.</div>
          ) : (
            items.map((n) => (
              <button
                key={n._id}
                type="button"
                className={`btn text-start border-0 border-bottom rounded-0 p-2 ${n.read ? '' : 'bg-light fw-semibold'}`}
                onClick={() => openItem(n)}
              >
                <div className="small">{n.message}</div>
                <div className="text-muted" style={{ fontSize: 11 }}>
                  {new Date(n.createdAt).toLocaleString()}
                </div>
              </button>
            ))
          )}
          <Link
            to="/notifications"
            className="text-center small p-2"
            onClick={() => setOpen(false)}
          >
            See all
          </Link>
        </div>
      )}
    </div>
  );
}