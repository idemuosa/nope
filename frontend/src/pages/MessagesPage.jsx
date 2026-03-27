import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { fetchUsers, fetchMe, getToken } from '../api';
import io from 'socket.io-client';

const API = 'http://localhost:8000';

export default function MessagesPage() {
  const [params] = useSearchParams();
  const [contacts, setContacts] = useState([]);
  const [search, setSearch] = useState('');
  const [active, setActive] = useState(null);
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [menuMsg, setMenuMsg] = useState(null); // Track message for reaction/delete menu
  const [recording, setRecording] = useState(false);
  const [socket, setSocket] = useState(null);
  const [me, setMe] = useState(null);
  const chatRef = useRef(null);
  const activeRef = useRef(null);
  const mediaRec = useRef(null);
  const chunks = useRef([]);
  const fileRef = useRef(null);

  useEffect(() => { activeRef.current = active; }, [active]);

  useEffect(() => {
    fetchMe().then(setMe).catch(() => {});
    fetchUsers().then(users => {
      setContacts(users.map(u => ({ ...u, lastMsg: 'Click to chat', time: '' })));
      const targetUser = params.get('user');
      if (targetUser) {
        const found = users.find(u => u.username === targetUser);
        if (found) setActive(found);
      }
    }).catch(() => {});
  }, [params]);

  useEffect(() => {
    if (!active || !socket) return;
    
    // Fetch chat history from Django API
    fetch(`${API}/api/chat-messages/?ordering=created_at`, {
      headers: { 'Authorization': `Token ${getToken()}` }
    }).then(r => r.json()).then(data => {
      const results = data.results || data;
      // Filter messages between 'me' and 'active'
      setMsgs(results.filter(m => 
        (m.sender?.username === active.username) || (m.receiver === active.id)
      ));
    }).catch(() => setMsgs([]));
  }, [active, socket]);

  useEffect(() => {
    if (!me) return;
    const s = io('http://localhost:4000', { query: { userId: me.username } });
    setSocket(s);

    s.on('message', m => {
      const isForActive = activeRef.current && m.from === activeRef.current.username;
      if (isForActive) {
        setMsgs(p => [...p, { sender: { username: m.from }, message: m.text, type: 'received', created_at: new Date().toISOString(), reactions: [] }]);
      }
      setContacts(prev => prev.map(c => 
        c.username === m.from 
          ? { ...c, lastMsg: m.text, time: 'now', unread: isForActive ? 0 : (c.unread || 0) + 1 } 
          : c
      ));
    });

    s.on('reaction', data => {
      setMsgs(prev => prev.map(m => {
        if (m.id === data.messageId) {
          const reactions = m.reactions || [];
          const existing = reactions.find(r => r.user.username === data.from);
          if (existing) existing.emoji = data.emoji;
          else reactions.push({ emoji: data.emoji, user: { username: data.from } });
          return { ...m, reactions: [...reactions] };
        }
        return m;
      }));
    });

    s.on('delete-message', data => {
      setMsgs(prev => prev.filter(m => m.id !== data.messageId));
    });

    s.on('typing', d => {
      if (activeRef.current && d.from === activeRef.current.username) setTyping(d.isTyping);
    });

    return () => s.disconnect();
  }, [me]);

  useEffect(() => { chatRef.current?.scrollTo(0, chatRef.current.scrollHeight); }, [msgs]);

  const send = () => {
    if (!text.trim() || !active || !socket) return;
    fetch(`${API}/api/chat-messages/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Token ${getToken()}` },
      body: JSON.stringify({ receiver: active.id, message: text })
    });
    socket.emit('message', { to: active.username, text });
    setMsgs(p => [...p, { sender: { username: 'me' }, message: text, type: 'sent', created_at: new Date().toISOString(), reactions: [] }]);
    setContacts(prev => prev.map(c => c.id === active.id ? { ...c, lastMsg: text, time: 'now' } : c));
    setText('');
    socket.emit('typing', { to: active.username, isTyping: false });
  };

  const handleReact = async (msgId, emoji) => {
    try {
      await fetch(`${API}/api/message-reactions/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Token ${getToken()}` },
        body: JSON.stringify({ message: msgId, emoji })
      });
      socket.emit('reaction', { messageId: msgId, emoji, to: active.username });
      setMsgs(prev => prev.map(m => m.id === msgId ? { ...m, reactions: [...(m.reactions || []), { emoji, user: { username: 'me' } }] } : m));
      setMenuMsg(null);
    } catch {}
  };

  const handleDelete = async (msgId) => {
    if (!window.confirm('Delete message?')) return;
    try {
      const res = await fetch(`${API}/api/chat-messages/${msgId}/`, {
        method: 'DELETE',
        headers: { 'Authorization': `Token ${getToken()}` }
      });
      if (res.ok) {
        socket.emit('delete-message', { messageId: msgId, to: active.username });
        setMsgs(prev => prev.filter(m => m.id !== msgId));
        setMenuMsg(null);
      } else {
        const err = await res.json().catch(() => ({}));
        alert(`Error: ${err.detail || 'Could not delete message'}`);
      }
    } catch (err) {
      alert('Network error while deleting message');
    }
  };

  const sendFile = async (e) => {
    const file = e.target.files[0];
    if (!file || !active) return;
    const fd = new FormData();
    fd.append('receiver', active.id);
    fd.append('file', file);
    fd.append('message', '');
    const res = await fetch(`${API}/api/chat-messages/`, {
      method: 'POST',
      headers: { 'Authorization': `Token ${getToken()}` },
      body: fd
    });
    if (res.ok) {
      const msg = await res.json();
      setMsgs(p => [...p, { ...msg, type: 'sent' }]);
    }
  };

  const startRecord = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRec.current = new MediaRecorder(stream);
      chunks.current = [];
      mediaRec.current.ondataavailable = e => chunks.current.push(e.data);
      mediaRec.current.onstop = async () => {
        const blob = new Blob(chunks.current, { type: 'audio/webm' });
        const fd = new FormData();
        fd.append('receiver', active.id);
        fd.append('voice', blob, 'voice_note.webm');
        fd.append('message', '');
        const res = await fetch(`${API}/api/chat-messages/`, {
          method: 'POST',
          headers: { 'Authorization': `Token ${getToken()}` },
          body: fd
        });
        if (res.ok) {
          const msg = await res.json();
          setMsgs(p => [...p, { ...msg, type: 'sent' }]);
        }
      };
      mediaRec.current.start();
      setRecording(true);
    } catch { alert('Microphone access denied'); }
  };
  const stopRecord = () => { mediaRec.current?.stop(); setRecording(false); };

  const onType = v => {
    setText(v);
    socket?.emit('typing', { to: active?.username, isTyping: v.length > 0 });
  };

  const isMine = (m) => m.type === 'sent' || m.sender?.username === 'me' || m.sender?.username === me?.username;

  const filteredContacts = contacts.filter(c => c.username.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="whatsapp-container">
      <div className="sidebar">
        <div className="sidebar-header">
          <img src="/static/img/default.png" className="my-avatar" alt="" />
          <div className="sidebar-actions">
            <span>⭕</span><span>💬</span><span>⋮</span>
          </div>
        </div>
        <div className="search-box">
          <div className="search-inner">
            <span>🔍</span>
            <input 
              placeholder="Search or start new chat" 
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="contact-list">
          {filteredContacts.map(c => (
            <div key={c.id} className={`contact-item ${active?.id === c.id ? 'active' : ''}`} 
              onClick={() => {
                setActive(c);
                setContacts(ps => ps.map(pc => pc.id === c.id ? { ...pc, unread: 0 } : pc));
              }}
            >
              <img src={c.profile_image || '/static/img/default.png'} className="contact-avatar" alt="" />
              <div className="contact-info">
                <div className="contact-top">
                  <span className="contact-name">{c.username}</span>
                  <div className="top-right">
                    <span className="contact-time">{c.time || ''}</span>
                    {c.unread > 0 && <span className="unread-badge">{c.unread}</span>}
                  </div>
                </div>
                <div className="contact-msg">{c.lastMsg}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="main-chat">
        {!active ? (
          <div className="chat-empty">
            <div className="empty-content">
              <div className="empty-icon">📱</div>
              <h2>Chat</h2>
              <p>Send and receive messages without keeping your phone online.<br/>Use WhatsApp on up to 4 linked devices and 1 phone at the same time.</p>
            </div>
            <div className="empty-footer">🔒 End-to-end encrypted</div>
          </div>
        ) : (
          <>
            <div className="chat-header">
              <div className="header-info">
                <img src={active.profile_image || '/static/img/default.png'} className="avatar" alt="" />
                <div className="title">
                  <h3>{active.username}</h3>
                  <div className="status">{typing ? 'typing...' : 'Online'}</div>
                </div>
              </div>
              <div className="header-actions">
                <Link to={`/call?user=${active.username}&type=video`} title="Video Call">📹</Link>
                <Link to={`/call?user=${active.username}&type=audio`} title="Voice Call">📞</Link>
                <span>🔍</span>
                <span>⋮</span>
              </div>
            </div>

            <div className="messages-area" ref={chatRef}>
              <div className="encryption-notice">
                🔒 Messages are end-to-end encrypted. No one outside of this chat, not even WhatsApp, can read or listen to them. Click to learn more.
              </div>
              {msgs.map((m, i) => (
                <div key={m.id || i} className={`bubble-wrapper ${isMine(m) ? 'sent' : 'received'}`}>
                  <div className="bubble" onClick={() => setMenuMsg(menuMsg === (m.id || i) ? null : (m.id || i))}>
                    {m.voice && <audio src={m.voice} controls className="voice-msg" />}
                    {m.file && (
                      <div className="file-msg">
                        {m.file.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                          <img src={m.file} className="msg-img" alt="" />
                        ) : m.file.match(/\.(mp4|webm|ogg)$/i) ? (
                          <video src={m.file} controls className="msg-video" />
                        ) : m.file.match(/\.(mp3|wav|m4a)$/i) ? (
                          <audio src={m.file} controls className="msg-audio" />
                        ) : (
                          <a href={m.file} target="_blank" rel="noreferrer" className="msg-file-link">📎 {m.file.split('/').pop()}</a>
                        )}
                      </div>
                    )}
                    {m.message && <div className="text-msg">{m.message}</div>}
                    
                    {/* Reactions Display */}
                    {m.reactions?.length > 0 && (
                      <div className="reactions-pill">
                        {Array.from(new Set(m.reactions.map(r => r.emoji))).join('')}
                        {m.reactions.length > 1 && <span className="react-count">{m.reactions.length}</span>}
                      </div>
                    )}

                    <div className="msg-footer">
                      <span className="time">
                        {m.created_at ? new Date(m.created_at).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}) : 'now'}
                      </span>
                      {isMine(m) && <span className="status-ticks">{m.seen ? '✓✓' : '✓'}</span>}
                    </div>

                    {/* Action Menu */}
                    {menuMsg === (m.id || i) && (
                      <div className="msg-action-menu">
                        <div className="react-options">
                          {['❤️', '😂', '😮', '😢', '🔥', '👍'].map(e => (
                            <span key={e} onClick={(ev) => { ev.stopPropagation(); handleReact(m.id, e); }}>{e}</span>
                          ))}
                        </div>
                        {isMine(m) && <button className="delete-opt" onClick={(ev) => { ev.stopPropagation(); handleDelete(m.id); }}>🗑️ Delete</button>}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {typing && <div className="typing-bubble">typing...</div>}
            </div>

            <div className="chat-footer">
              <button className="footer-btn" onClick={() => setShowEmoji(!showEmoji)}>😊</button>
              <button className="footer-btn" onClick={() => fileRef.current?.click()}>📎</button>
              <input type="file" ref={fileRef} onChange={sendFile} hidden accept="image/*,video/*,audio/*" />
              <div className="input-wrapper">
                <input 
                  value={text} 
                  onChange={e => onType(e.target.value)} 
                  onKeyDown={e => e.key === 'Enter' && send()} 
                  placeholder="Type a message" 
                />
              </div>
              {text.trim() ? (
                <button className="send-btn" onClick={send}>➤</button>
              ) : (
                <button className="footer-btn" onClick={recording ? stopRecord : startRecord}>
                  {recording ? '⏹️' : '🎤'}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
