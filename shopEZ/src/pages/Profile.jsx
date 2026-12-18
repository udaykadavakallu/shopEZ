import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const emptyAddr = { label: '', fullName: '', phone: '', line1: '', city: '', state: '', postalCode: '' };
const emptyPw = { currentPassword: '', newPassword: '', confirm: '' };

export default function Profile() {
  const { user, setUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [details, setDetails] = useState({ name: '', phone: '' });
  const [pw, setPw] = useState(emptyPw);
  const [addr, setAddr] = useState(emptyAddr);

  useEffect(() => {
    api.get('/account/profile').then((res) => {
      setProfile(res.data.user);
      setDetails({ name: res.data.user.name, phone: res.data.user.phone || '' });
    });
  }, []);

  const saveDetails = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/account/profile', details);
      setProfile(data.user);
      setUser((u) => ({ ...u, name: data.user.name }));
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update profile');
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (pw.newPassword !== pw.confirm) {
      toast.error('New passwords do not match');
      return;
    }
    try {
      await api.put('/account/password', {
        currentPassword: pw.currentPassword,
        newPassword: pw.newPassword,
      });
      toast.success('Password updated');
      setPw(emptyPw);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not change password');
    }
  };

  const addAddress = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/account/addresses', addr);
      setProfile((p) => ({ ...p, addresses: data.addresses }));
      setAddr(emptyAddr);
      toast.success('Address saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save address');
    }
  };

  const deleteAddress = async (id) => {
    try {
      const { data } = await api.delete(`/account/addresses/${id}`);
      setProfile((p) => ({ ...p, addresses: data.addresses }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete address');
    }
  };

  if (!profile) return <p className="text-center mt-5 text-muted">Loading...</p>;

  const setA = (k) => (e) => setAddr({ ...addr, [k]: e.target.value });

  return (
    <div className="container my-4" style={{ maxWidth: 700 }}>
      <h3 className="mb-3">My profile</h3>

      <div className="card p-3 mb-4">
        <h5>Details</h5>
        <form onSubmit={saveDetails}>
          <input className="form-control mb-2" value={profile.email} disabled />
          <input className="form-control mb-2" placeholder="Name" required
            value={details.name} onChange={(e) => setDetails({ ...details, name: e.target.value })} />
          <input className="form-control mb-2" placeholder="Phone"
            value={details.phone} onChange={(e) => setDetails({ ...details, phone: e.target.value })} />
          <div className="text-muted small mb-2">Role: {profile.role}</div>
          <button className="btn btn-dark">Save details</button>
        </form>
      </div>

      <div className="card p-3 mb-4">
        <h5>Change password</h5>
        <form onSubmit={changePassword}>
          <input className="form-control mb-2" type="password" placeholder="Current password" required
            value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
          <input className="form-control mb-2" type="password" minLength={6} placeholder="New password (min 6)" required
            value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
          <input className="form-control mb-2" type="password" minLength={6} placeholder="Confirm new password" required
            value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
          <button className="btn btn-dark">Update password</button>
        </form>
      </div>

      {user?.role === 'customer' && (
        <div className="card p-3">
          <h5>Saved addresses</h5>
          {profile.addresses.length === 0 && <p className="text-muted">No saved addresses yet.</p>}
          {profile.addresses.map((a) => (
            <div key={a._id} className="d-flex justify-content-between align-items-start border rounded p-2 mb-2">
              <div className="small">
                <b>{a.label || a.fullName}</b>
                <div>{a.fullName}, {a.phone}</div>
                <div className="text-muted">{a.line1}, {a.city} {a.state} {a.postalCode}</div>
              </div>
              <button className="btn btn-outline-danger btn-sm" onClick={() => deleteAddress(a._id)}>
                Delete
              </button>
            </div>
          ))}

          {profile.addresses.length < 5 && (
            <form onSubmit={addAddress} className="mt-3">
              <h6>Add an address</h6>
              <input className="form-control mb-2" placeholder="Label (e.g. Home)" value={addr.label} onChange={setA('label')} />
              <input className="form-control mb-2" placeholder="Full name" required value={addr.fullName} onChange={setA('fullName')} />
              <input className="form-control mb-2" placeholder="Phone" required value={addr.phone} onChange={setA('phone')} />
              <input className="form-control mb-2" placeholder="Address" required value={addr.line1} onChange={setA('line1')} />
              <div className="row g-2 mb-2">
                <div className="col"><input className="form-control" placeholder="City" required value={addr.city} onChange={setA('city')} /></div>
                <div className="col"><input className="form-control" placeholder="State" value={addr.state} onChange={setA('state')} /></div>
                <div className="col"><input className="form-control" placeholder="PIN code" required value={addr.postalCode} onChange={setA('postalCode')} /></div>
              </div>
              <button className="btn btn-dark">Save address</button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}