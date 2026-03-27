import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchPosts, createPost, toggleLike, createComment, deleteComment, deletePost, fetchMe } from '../api';

export default function DashboardPage() {
  const [posts, setPosts] = useState([]);
  const [caption, setCaption] = useState('');
  const [image, setImage] = useState(null);
  const [commentText, setCommentText] = useState({});
  const [loading, setLoading] = useState(true);
  const [me, setMe] = useState(null);

  useEffect(() => {
    fetchMe().then(setMe).catch(() => {});
  }, []);

  const loadPosts = () => {
    setLoading(true);
    fetchPosts().then(data => {
      setPosts(Array.isArray(data) ? data : []);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { loadPosts(); }, []);

  const handlePost = async (e) => {
    e.preventDefault();
    if (!caption && !image) return;
    const fd = new FormData();
    fd.append('caption', caption);
    if (image) fd.append('image', image);
    await createPost(fd);
    setCaption(''); setImage(null);
    loadPosts();
  };

  const handleLike = async (id) => { await toggleLike(id); loadPosts(); };
  
  const handleComment = async (postId) => {
    if (!commentText[postId]) return;
    await createComment(postId, commentText[postId]);
    setCommentText({ ...commentText, [postId]: '' });
    loadPosts();
  };

  const handleDeletePost = async (id) => {
    if (!window.confirm('Delete this post?')) return;
    try {
      const res = await deletePost(id);
      if (res.ok) {
        setPosts(prev => prev.filter(p => p.id !== id));
      } else {
        const err = await res.json().catch(() => ({}));
        alert(`Error: ${err.detail || 'Could not delete post'}`);
      }
    } catch (err) {
      alert('Network error while deleting post');
    }
  };

  const handleDeleteComment = async (id) => {
    await deleteComment(id);
    loadPosts();
  };

  return (
    <div className="dashboard-feed">
      <div className="feed-header">
        <h2>Dashboard Feed</h2>
      </div>

      {/* Compose Card */}
      <div className="post-card compose-card">
        <form onSubmit={handlePost}>
          <textarea 
            value={caption} 
            onChange={e => setCaption(e.target.value)} 
            placeholder="What's on your mind?" 
            className="compose-input" 
          />
          <div className="compose-actions">
            <label className="file-label">
              📷 Photo/Video
              <input 
                type="file" 
                accept="image/*,video/*" 
                onChange={e => setImage(e.target.files[0])} 
                hidden 
              />
            </label>
            {image && <span className="file-name">{image.name}</span>}
            <button type="submit" className="btn-post" disabled={!caption && !image}>Post</button>
          </div>
        </form>
      </div>

      {/* Posts Feed */}
      {loading ? (
        <div className="feed-loading">Loading posts...</div>
      ) : (
        <div className="posts-list">
          {posts.map(post => (
            <div key={post.id} className="post-card">
              <div className="post-header">
                <img src={post.user?.profile_image || '/static/img/default.png'} className="avatar" alt="" />
                <div className="user-meta">
                  <strong>{post.user?.username}</strong>
                  <div className="post-time">{new Date(post.created_at).toLocaleString()}</div>
                </div>
                {(me?.id === post.user?.id || me?.username === post.user?.username) && (
                  <button className="btn-delete-post" onClick={() => handleDeletePost(post.id)}>🗑️</button>
                )}
              </div>

              <div className="post-caption">{post.caption}</div>

              {post.image && (
                <div className="post-media-container">
                  {post.image.match(/\.(mp4|webm|ogg)$/i) ? (
                    <video src={post.image} controls className="post-media" />
                  ) : (
                    <img src={post.image} className="post-media" alt="" />
                  )}
                </div>
              )}

              <div className="post-actions">
                <button className={`action-btn like-btn`} onClick={() => handleLike(post.id)}>
                  ❤️ {post.likes_count || 0} Likes
                </button>
                <button className="action-btn comment-btn">
                  💬 {post.comments?.length || 0} Comments
                </button>
                <Link to={`/messages?user=${post.user?.username}`} className="action-btn message-btn" style={{ textDecoration: 'none' }}>
                  ✉️ Message
                </Link>
              </div>

              <div className="comments-section">
                {post.comments?.map(c => (
                  <div key={c.id} className="comment">
                    <img src={c.user?.profile_image || '/static/img/default.png'} className="comment-avatar" alt="" />
                    <div className="comment-content">
                      <div className="comment-bubble">
                        <strong>{c.user?.username}</strong>
                        <p>{c.content}</p>
                      </div>
                      <div className="comment-footer">
                        <span className="comment-time">{new Date(c.created_at).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
                        {(me?.id === c.user?.id || me?.username === c.user?.username) && (
                          <span className="comment-delete" onClick={() => handleDeleteComment(c.id)}>Delete</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                
                <div className="comment-compose">
                  <input
                    value={commentText[post.id] || ''}
                    onChange={e => setCommentText({ ...commentText, [post.id]: e.target.value })}
                    placeholder="Write a comment..."
                    onKeyDown={e => e.key === 'Enter' && handleComment(post.id)}
                  />
                  <button onClick={() => handleComment(post.id)}>Send</button>
                </div>
              </div>
            </div>
          ))}
          {posts.length === 0 && <p className="no-posts">No posts to show.</p>}
        </div>
      )}
    </div>
  );
}
