import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'customer', storeName: '' });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      await register(form);
      toast.success('Account created');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="container" style={{ maxWidth: 420 }}>
      <h3 className="mt-5 mb-3">Create account</h3>
      <form onSubmit={submit}>
        <input className="form-control mb-3" placeholder="Full name" required value={form.name} onChange={set('name')} />
        <input className="form-control mb-3" type="email" placeholder="Email" required value={form.email} onChange={set('email')} />
        <input className="form-control mb-3" type="password" minLength={6} placeholder="Password (min 6)" required value={form.password} onChange={set('password')} />
        <select className="form-select mb-3" value={form.role} onChange={set('role')}>
          <option value="customer">I want to shop</option>
          <option value="seller">I want to sell</option>
        </select>
        {form.role === 'seller' && (
          <input className="form-control mb-3" placeholder="Store name" required value={form.storeName} onChange={set('storeName')} />
        )}
        <button className="btn btn-dark w-100">Register</button>
      </form>
      <p className="mt-3 text-center">Already registered? <Link to="/login">Login</Link></p>
    </div>
  );
}