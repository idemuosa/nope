// Central API helper – talks to Django REST API on port 8000
const API_BASE = 'http://localhost:8000';

let token = localStorage.getItem('token') || '';

export const setToken = (t) => { token = t; localStorage.setItem('token', t); };
export const getToken = () => token;
export const clearToken = () => { token = ''; localStorage.removeItem('token'); };

const headers = () => ({
  'Content-Type': 'application/json',
  ...(token ? { 'Authorization': `Token ${token}` } : {})
});

const headersMultipart = () => ({
  ...(token ? { 'Authorization': `Token ${token}` } : {})
});

// ---- Auth ----
export const loginUser = async (username, password) => {
  const res = await fetch(`${API_BASE}/api/auth/token/`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  const data = await res.json();
  if (data.token) setToken(data.token);
  return data;
};

// ---- Users ----
export const fetchUsers = () => fetch(`${API_BASE}/api/users/`, { headers: headers() }).then(r => r.json());
export const fetchUser = (id) => fetch(`${API_BASE}/api/users/${id}/`, { headers: headers() }).then(r => r.json());

// ---- Posts (Social Feed) ----
export const fetchPosts = () => fetch(`${API_BASE}/api/posts/`, { headers: headers() }).then(r => r.json());
export const createPost = (formData) => fetch(`${API_BASE}/api/posts/`, { method: 'POST', headers: headersMultipart(), body: formData }).then(r => r.json());
export const deletePost = (id) => fetch(`${API_BASE}/api/posts/${id}/`, { method: 'DELETE', headers: headers() });

// ---- Comments ----
export const fetchComments = () => fetch(`${API_BASE}/api/comments/`, { headers: headers() }).then(r => r.json());
export const createComment = (postId, content) => fetch(`${API_BASE}/api/comments/`, { method: 'POST', headers: headers(), body: JSON.stringify({ post: postId, content }) }).then(r => r.json());
export const deleteComment = (id) => fetch(`${API_BASE}/api/comments/${id}/`, { method: 'DELETE', headers: headers() });

// ---- Likes ----
export const toggleLike = (postId) => fetch(`${API_BASE}/Chat/toggle-like/${postId}/`, { method: 'POST', headers: headers() }).then(r => r.json());

// ---- Messages ----
export const fetchMessages = () => fetch(`${API_BASE}/api/chat-messages/`, { headers: headers() }).then(r => r.json());
export const fetchChatHistory = (username) => fetch(`${API_BASE}/Chat/ajax/fetch_messages/${username}/`, { headers: { ...headers(), 'X-Requested-With': 'XMLHttpRequest' } }).then(r => r.json());
export const sendMessage = (to, text) => {
  const form = new FormData(); form.append('to', to); form.append('text', text);
  return fetch(`${API_BASE}/Chat/ajax/send_message/`, { method: 'POST', headers: { 'Authorization': `Token ${token}`, 'X-Requested-With': 'XMLHttpRequest' }, body: form }).then(r => r.json());
};

// ---- Dashboard ----
export const fetchDashboard = () => fetch(`${API_BASE}/api/users/`, { headers: headers() }).then(r => r.json());

// ---- Reactions ----
export const deleteMessage = (id) => fetch(`${API_BASE}/api/chat-messages/${id}/`, { method: 'DELETE', headers: headers() });
export const reactToMessage = (messageId, emoji) => fetch(`${API_BASE}/api/message-reactions/`, { method: 'POST', headers: headers(), body: JSON.stringify({ message: messageId, emoji }) }).then(r => r.json());
// ---- Notifications ----
export const fetchNotifications = () => fetch(`${API_BASE}/api/notifications/`, { headers: headers() }).then(r => r.json());
export const markNotificationRead = (id) => fetch(`${API_BASE}/api/notifications/${id}/`, { method: 'PATCH', headers: headers(), body: JSON.stringify({ is_read: true }) }).then(r => r.json());

// ---- Profile & Self ----
export const fetchMe = () => fetch(`${API_BASE}/api/users/me/`, { headers: headers() }).then(r => r.json());
export const updateMe = (formData) => fetch(`${API_BASE}/api/users/me/`, { 
  method: 'PATCH', 
  headers: headersMultipart(), 
  body: formData 
}).then(r => r.json());
