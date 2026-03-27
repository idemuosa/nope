import React, { useState, useEffect } from 'react';
import { fetchMe, updateMe } from '../api';

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [username, setUsername] = useState('');
  const [msg, setMsg] = useState('');
  const [image, setImage] = useState(null);

  useEffect(() => {
    fetchMe().then(data => {
      setUser(data);
      setUsername(data.username);
    });
  }, []);

  const save = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('username', username);
    if (image) fd.append('profile_image', image);

    const res = await updateMe(fd);
    if (res.id) {
      setMsg('Profile updated successfully!');
      setUser(res);
    } else {
      setMsg('Error updating profile.');
    }
  };

  if (!user) return <div className="dashboard-loading">Loading profile...</div>;

  return (
    <div className="dashboard-container">
      <h1 className="dashboard-title">My Profile</h1>
      <div className="post-card" style={{ maxWidth: 500, padding: 30 }}>
        <form onSubmit={save}>
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <img 
              src={user.profile_image || '/static/img/default.png'} 
              style={{ width: 120, height: 120, borderRadius: '50%', objectFit: 'cover', border: '4px solid #f0f2f5' }} 
              alt="Profile" 
            />
            <div style={{ marginTop: 10 }}>
              <label className="file-label">
                Change Photo
                <input type="file" hidden onChange={e => setImage(e.target.files[0])} />
              </label>
              {image && <p style={{ fontSize: 12, color: 'var(--whatsapp-green)' }}>{image.name} selected</p>}
            </div>
          </div>

          <div className="input-group" style={{ marginBottom: 20 }}>
            <label style={{ position: 'static', display: 'block', marginBottom: 8, color: '#65676b' }}>Username</label>
            <input 
              value={username} 
              onChange={e => setUsername(e.target.value)} 
              style={{ paddingLeft: 15 }}
              placeholder="Enter username"
            />
          </div>

          <div className="input-group" style={{ marginBottom: 20 }}>
            <label style={{ position: 'static', display: 'block', marginBottom: 8, color: '#65676b' }}>Email</label>
            <input value={user.email} disabled style={{ background: '#f0f2f5', paddingLeft: 15 }} />
          </div>

          {msg && <p style={{ color: msg.includes('Error') ? 'red' : 'green', marginBottom: 15 }}>{msg}</p>}

          <button className="btn-post" style={{ width: '100%' }} type="submit">Save Changes</button>
        </form>
      </div>
    </div>
  );
}
