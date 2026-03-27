import React, { useEffect, useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { clearToken, fetchUsers, fetchNotifications, fetchMe } from '../api';

export default function Layout() {
  const nav = useNavigate();
  const [users, setUsers] = useState([]);
  const [me, setMe] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [showNotifs, setShowNotifs] = useState(false);

  useEffect(() => { 
    fetchUsers().then(setUsers).catch(() => {});
    fetchNotifications().then(setNotifications).catch(() => {});
    fetchMe().then(setMe).catch(() => {});
    
    // Refresh notifications every 30 seconds
    const interval = setInterval(() => {
      fetchNotifications().then(setNotifications).catch(() => {});
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  // Simple color hash for dynamic borders
  const getDynamicColor = (str) => {
    if (!str) return '#25d366';
    let hash = 0;
    for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
    return `hsl(${Math.abs(hash) % 360}, 70%, 50%)`;
  };

  return (
    <div className="app-container">
      {/* Glassmorphism Sidebar — from base.html */}
      <div className="sidebar">
        <div className="sidebar-header">
          <h2>Social</h2>
          <div className="header-actions">
            <NavLink to="/dashboard" title="Social Feed" className="header-icon">👥</NavLink>
            <div className="notif-wrapper" onClick={() => setShowNotifs(!showNotifs)}>
              <span className="notif-bell header-icon" title="Notifications">🔔</span>
              {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
              {showNotifs && (
                <div className="notif-dropdown">
                  <h4>Notifications</h4>
                  {notifications.length === 0 ? <p>No notifications</p> : (
                    notifications.map(n => (
                      <div key={n.id} className={`notif-item ${n.is_read ? '' : 'unread'}`}>
                        <strong>{n.sender.username}</strong> 
                        {n.notification_type === 'like' && ' liked your post'}
                        {n.notification_type === 'comment' && ' commented on your post'}
                        {n.notification_type === 'message' && ' sent you a message'}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
            <span className="header-icon" onClick={() => { clearToken(); nav('/login'); }} title="Logout">🚪</span>
          </div>
        </div>

        <div className="contact-list">
          {/* Navigation Links — from base.html */}
          <NavLink to="/messages" className={({isActive}) => `contact-item ${isActive ? 'active' : ''}`}>
            <div className="contact-icon">💬</div>
            <div className="contact-info">
              <div className="contact-name">Chat Room</div>
              <div className="contact-status">Enter & send messages</div>
            </div>
          </NavLink>

          <NavLink to="/dashboard" className={({isActive}) => `contact-item ${isActive ? 'active' : ''}`}>
            <div className="contact-icon">📱</div>
            <div className="contact-info">
              <div className="contact-name">New Post</div>
              <div className="contact-status">Latest updates</div>
            </div>
          </NavLink>

          <hr style={{border:0, borderTop:'1px solid #f0f2f5', margin:'10px 0'}} />

          {/* Dynamic Contacts */}
          {users.map(u => (
            <NavLink key={u.id} to={`/messages?user=${u.username}`} className="contact-item">
              <img 
                src={u.profile_image || '/static/img/default.png'} 
                className="contact-avatar" 
                style={{borderColor: getDynamicColor(u.username)}}
                alt="" 
              />
              <div className="contact-info">
                <div className="contact-name">{u.username}</div>
                <div className="contact-status">Click to chat</div>
              </div>
            </NavLink>
          ))}
        </div>

        <div className="sidebar-footer">
          <NavLink to="/profile" className={({isActive}) => `contact-item ${isActive ? 'active' : ''}`} style={{padding:10}}>
            <img src={me?.profile_image || '/static/img/default.png'} className="contact-avatar" style={{width:32, height:32}} alt="" />
            <div className="contact-info">
              <div className="contact-name">{me?.username || 'Profile'}</div>
              <div className="contact-status">Edit Settings</div>
            </div>
          </NavLink>
        </div>
      </div>

      {/* Main Content Area — from base.html chat-main */}
      <div className="chat-main">
        <Outlet />
      </div>
    </div>
  );
}
