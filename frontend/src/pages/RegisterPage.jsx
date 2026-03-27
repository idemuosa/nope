import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API = 'http://localhost:8000';

export default function RegisterPage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const nav = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    if (password !== password2) { setError('Passwords do not match'); return; }
    try {
      const res = await fetch(`${API}/api/users/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password })
      });
      if (res.ok) nav('/login');
      else {
        const data = await res.json();
        setError(data.username?.[0] || data.email?.[0] || 'Registration failed');
      }
    } catch { setError('Network error'); }
  };

  return (
    <div className="auth-bg">
      <div className="auth-card">
        <h3 className="auth-title">Create Account ✨</h3>
        <p className="auth-subtitle">Sign up to get started</p>
        {error && <div className="auth-error">{error}</div>}
        <form onSubmit={handleRegister}>
          <div className="input-group">
            <span className="icon">👤</span>
            <input placeholder=" " value={username} onChange={e => setUsername(e.target.value)} required />
            <label>Username</label>
          </div>
          <div className="input-group">
            <span className="icon">✉️</span>
            <input type="email" placeholder=" " value={email} onChange={e => setEmail(e.target.value)} required />
            <label>Email</label>
          </div>
          <div className="input-group">
            <span className="icon">🔒</span>
            <input type={showPw ? 'text' : 'password'} placeholder=" " value={password} onChange={e => setPassword(e.target.value)} required />
            <label>Password</label>
            <span className="toggle" onClick={() => setShowPw(!showPw)}>{showPw ? '🙈' : '👁️'}</span>
          </div>
          <div className="input-group">
            <span className="icon">🔒</span>
            <input type="password" placeholder=" " value={password2} onChange={e => setPassword2(e.target.value)} required />
            <label>Confirm Password</label>
          </div>
          <button type="submit" className="btn-login">Register</button>
        </form>
        <p className="auth-link">Already have an account? <a href="/login">Login</a></p>
      </div>
    </div>
  );
}
