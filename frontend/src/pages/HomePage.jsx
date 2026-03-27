import React, { useState, useEffect } from 'react';
import { fetchPosts, createPost, toggleLike, createComment, deleteComment, deletePost } from '../api';

export default function HomePage() {
  const [posts, setPosts] = useState([]);
  const [caption, setCaption] = useState('');
  const [image, setImage] = useState(null);
  const [commentText, setCommentText] = useState({});

  const loadPosts = () => fetchPosts().then(data => setPosts(Array.isArray(data) ? data : [])).catch(() => {});
  useEffect(() => { loadPosts(); }, []);

  const handlePost = async (e) => {
    e.preventDefault();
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

  return (
    <div className="feed-container">
      {/* Compose — Facebook-style */}
      <div className="post-card compose-card">
        <form onSubmit={handlePost}>
          <textarea value={caption} onChange={e => setCaption(e.target.value)} placeholder="What's on your mind?" className="compose-input" />
          <div className="compose-actions">
            <label className="file-label">📷 Photo/Video
              <input type="file" accept="image/*,video/*" onChange={e => setImage(e.target.files[0])} hidden />
            </label>
            <button type="submit" className="btn-post">Post</button>
          </div>
        </form>
      </div>

      {/* Posts Feed */}
      {posts.map(post => (
        <div key={post.id} className="post-card">
          <div className="post-header">
            <img src={post.user?.profile_image || '/static/img/default.png'} className="avatar" alt="" />
            <div>
              <strong>{post.user?.username}</strong>
              <div className="post-time">{new Date(post.created_at).toLocaleString()}</div>
            </div>
            <button className="btn-delete" onClick={() => { deletePost(post.id); loadPosts(); }}>🗑️</button>
          </div>

          {post.image && (
            post.image.endsWith('.mp4')
              ? <video src={post.image} controls className="post-media" />
              : <img src={post.image} className="post-media" alt="" />
          )}

          <div className="post-caption">{post.caption}</div>

          <div className="post-actions">
            <button className="action-btn" onClick={() => handleLike(post.id)}>❤️ {post.likes_count || 0}</button>
            <span className="action-btn">💬 {post.comments?.length || 0}</span>
          </div>

          <div className="comments-section">
            {post.comments?.map(c => (
              <div key={c.id} className="comment">
                <strong>{c.user?.username}</strong>: {c.content}
                <span className="comment-delete" onClick={() => { deleteComment(c.id); loadPosts(); }}>✕</span>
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
    </div>
  );
}
