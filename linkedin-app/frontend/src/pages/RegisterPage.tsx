import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '',
    password: '', confirmPassword: '', phone: ''
  });
  const [errors, setErrors] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const validate = () => {
    const e: any = {};
    if (!form.firstName) e.firstName = 'Please provide a valid firstName';
    else if (!/^[A-Z][a-zA-Z]*$/.test(form.firstName)) e.firstName = 'First name must start with capital letter and contain only letters';
    if (!form.lastName) e.lastName = 'Please provide a valid lastName';
    else if (!/^[A-Z][a-zA-Z]*$/.test(form.lastName)) e.lastName = 'Last name must start with capital letter and contain only letters';
    if (!form.email) e.email = 'Please provide a valid email';
    else if (!/^[\w._%+\-]+@[\w.\-]+\.(com|org|in)$/.test(form.email)) e.email = 'Please provide a valid email';
    if (!form.password) e.password = 'Please provide a valid password';
    else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,16}$/.test(form.password))
      e.password = 'Password must be 8–16 chars with uppercase, lowercase, digit and special character';
    if (form.confirmPassword !== form.password) e.confirmPassword = 'Passwords do not match';
    return e;
  };

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [field]: e.target.value });
    setErrors({ ...errors, [field]: '' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true); setServerError('');
    try {
      const data = await authService.register(form);
      login(data.token, data.user);
      alert('Account has been created successfully! Please set up your profile.');
      navigate('/profile-setup');
    } catch (err: any) {
      const msg = err.response?.data;
      if (typeof msg === 'object' && msg !== null) {
        setErrors(msg);
      } else {
        setServerError(msg?.message || err.response?.data?.message || 'Registration failed');
      }
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-hero">
        <div className="auth-hero-content">
          <svg viewBox="0 0 24 24" fill="white" width="48" height="48">
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
          </svg>
          <h1>Join the<br/>community</h1>
          <p>Over 900 million members worldwide. Build your professional network today.</p>
        </div>
      </div>

      <div className="auth-form-side" style={{ maxWidth: 520 }}>
        <div className="auth-card" style={{ maxWidth: 440 }}>
          <h2>Create account</h2>
          <p className="auth-subtitle">Make the most of your professional life</p>
          {serverError && <div className="alert alert-error">{serverError}</div>}
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">First Name</label>
                <input className={`form-input ${errors.firstName ? 'error' : ''}`}
                  value={form.firstName} onChange={handleChange('firstName')} placeholder="John" />
                {errors.firstName && <span className="form-error">{errors.firstName}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <input className={`form-input ${errors.lastName ? 'error' : ''}`}
                  value={form.lastName} onChange={handleChange('lastName')} placeholder="Doe" />
                {errors.lastName && <span className="form-error">{errors.lastName}</span>}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className={`form-input ${errors.email ? 'error' : ''}`} type="email"
                value={form.email} onChange={handleChange('email')} placeholder="john@example.com" />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Phone (optional)</label>
              <input className="form-input" value={form.phone}
                onChange={handleChange('phone')} placeholder="+91 9876543210" />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className={`form-input ${errors.password ? 'error' : ''}`} type="password"
                value={form.password} onChange={handleChange('password')} placeholder="Min 8 chars" />
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input className={`form-input ${errors.confirmPassword ? 'error' : ''}`} type="password"
                value={form.confirmPassword} onChange={handleChange('confirmPassword')} placeholder="Re-enter password" />
              {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
            </div>
            <button className="btn btn-primary w-full btn-lg" type="submit" disabled={loading}>
              {loading ? <span className="spinner" style={{ width: 18, height: 18 }} /> : 'Agree & Join'}
            </button>
          </form>
          <div className="auth-divider"><span>or</span></div>
          <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
