import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const roles = ['', 'customer', 'seller', 'delivery', 'admin'];
const emptyStaff = { name: '', email: '', password: '', role: 'delivery', phone: '' };

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState(null);
  const [role, setRole] = useState('');
  const [staff, setStaff] = useState(emptyStaff);
  const setS = (k) => (e) => setStaff({ ...staff, [k]: e.target.value });

  const load = () =>
    api.get('/admin/users', { params: role ? { role } : {} }).then((res) => setUsers(res.data.users));

  useEffect(() => {
    load();
  }, [role]);

  const update = async (id, body) => {
    try {
      await api.put(`/admin/users/${id}`, body);
      toast.success('Updated');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update');
    }
  };

  const createStaff = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/users', staff);
      toast.success('Account created');
      setStaff(emptyStaff);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create account');
    }
  };

  return (
    <div className="container my-4" style={{ maxWidth: 1000 }}>
      <h3 className="mb-3">Users</h3>

      <div className="card p-3 mb-4">
        <h5>Create delivery partner or admin account</h5>
        <form onSubmit={createStaff} className="row g-2">
          <div className="col-12 col-md-3"><input className="form-control" placeholder="Name" required value={staff.name} onChange={setS('name')} /></div>
          <div className="col-12 col-md-3"><input className="form-control" type="email" placeholder="Email" required value={staff.email} onChange={setS('email')} /></div>
          <div className="col-6 col-md-2"><input className="form-control" type="password" minLength={6} placeholder="Password" required value={staff.password} onChange={setS('password')} /></div>
          <div className="col-6 col-md-2">
            <select className="form-select" value={staff.role} onChange={setS('role')}>
              <option value="delivery">Delivery partner</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="col-12 col-md-2"><button className="btn btn-dark w-100">Create</button></div>
        </form>
      </div>

      <div className="d-flex gap-2 mb-3 flex-wrap">
        {roles.map((r) => (
          <button
            key={r || 'all'}
            className={`btn btn-sm ${role === r ? 'btn-dark' : 'btn-outline-dark'}`}
            onClick={() => setRole(r)}
          >
            {r || 'All'}
          </button>
        ))}
      </div>

      {!users ? (
        <p className="text-muted">Loading...</p>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Seller status</th>
                <th>Active</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const isMe = u._id === me?.id;
                return (
                  <tr key={u._id}>
                    <td>{u.name}{u.storeName ? ` (${u.storeName})` : ''}</td>
                    <td>{u.email}</td>
                    <td>{u.role}</td>
                    <td>
                      {u.role === 'seller' ? (
                        <span
                          className={`badge bg-${
                            u.sellerStatus === 'approved' ? 'success' : u.sellerStatus === 'rejected' ? 'danger' : 'warning text-dark'
                          }`}
                        >
                          {u.sellerStatus}
                        </span>
                      ) : '-'}
                    </td>
                    <td>{u.isActive ? 'Yes' : 'No'}</td>
                    <td>
                      {isMe ? (
                        <span className="text-muted small">You</span>
                      ) : (
                        <div className="d-flex gap-1 flex-wrap">
                          {u.role === 'seller' && u.sellerStatus !== 'approved' && (
                            <button className="btn btn-success btn-sm" onClick={() => update(u._id, { sellerStatus: 'approved' })}>Approve</button>
                          )}
                          {u.role === 'seller' && u.sellerStatus !== 'rejected' && (
                            <button className="btn btn-outline-danger btn-sm" onClick={() => update(u._id, { sellerStatus: 'rejected' })}>Reject</button>
                          )}
                          <button className="btn btn-outline-dark btn-sm" onClick={() => update(u._id, { isActive: !u.isActive })}>
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}