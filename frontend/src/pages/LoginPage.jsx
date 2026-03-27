import React, { useState } from 'react';
import { loginUser } from '../api';
import { useNavigate } from 'react-router-dom';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const nav = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await loginUser(username, password);
      if (data.token) nav('/');
      else setError(data.non_field_errors?.[0] || 'Login failed');
    } catch { setError('Network error'); }
  };

  return (
    <div className="auth-bg">
      <div className="auth-card">
        <h3 className="auth-title">Welcome Back 👋</h3>
        <p className="auth-subtitle">Login to continue</p>
        {error && <div className="auth-error">{error}</div>}
        <form onSubmit={handleLogin}>
          <div className="input-group">
            <span className="icon">👤</span>
            <input placeholder=" " value={username} onChange={e => setUsername(e.target.value)} required />
            <label>Username</label>
          </div>
          <div className="input-group">
            <span className="icon">🔒</span>
            <input type={showPw ? 'text' : 'password'} placeholder=" " value={password} onChange={e => setPassword(e.target.value)} required />
            <label>Password</label>
            <span className="toggle" onClick={() => setShowPw(!showPw)}>{showPw ? '🙈' : '👁️'}</span>
          </div>
          <button type="submit" className="btn-login">Login</button>
        </form>
        <p className="auth-link">Don't have an account? <a href="/register">Register</a></p>
      </div>
    </div>
  );
}
