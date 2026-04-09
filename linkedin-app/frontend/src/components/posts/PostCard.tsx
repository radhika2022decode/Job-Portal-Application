import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Post, Comment } from '../../types';
import { postService } from '../../services';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../common/Avatar';
import { formatDistanceToNow } from 'date-fns';
import './PostCard.css';

interface Props {
  post: Post;
  onUpdate?: (post: Post) => void;
  onDelete?: (id: number) => void;
}

const PostCard: React.FC<Props> = ({ post, onUpdate, onDelete }) => {
  const { user } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [replyTo, setReplyTo] = useState<{ id: number; name: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [shareComment, setShareComment] = useState('');
  const [showMenu, setShowMenu] = useState(false);

  const isOwner = user?.id === post.author.id;

  const handleLike = async () => {
    try {
      const updated = await postService.toggleLike(post.id);
      onUpdate?.(updated);
    } catch {}
  };

  const handleComment = async () => {
    if (!commentText.trim()) return;
    setLoading(true);
    try {
      await postService.addComment(post.id, {
        content: commentText,
        parentCommentId: replyTo?.id || null
      });
      const updated = await postService.getById(post.id);
      onUpdate?.(updated);
      setCommentText('');
      setReplyTo(null);
    } catch {}
    setLoading(false);
  };

  const handleShare = async () => {
    try {
      const updated = await postService.share(post.id, { shareComment });
      onUpdate?.(updated);
      setShowShare(false);
      setShareComment('');
      alert('Post shared successfully!');
    } catch (e: any) {
      alert(e.response?.data?.message || 'Already shared');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await postService.delete(post.id);
      onDelete?.(post.id);
    } catch {}
  };

  const renderComment = (c: Comment, depth = 0) => (
    <div key={c.id} className={`comment-item ${depth > 0 ? 'reply' : ''}`}>
      <Avatar user={c.user} size="xs" />
      <div className="comment-body">
        <div className="comment-bubble">
          <Link to={`/profile/${c.user.id}`} className="comment-author">
            {c.user.firstName} {c.user.lastName}
          </Link>
          <p>{c.content}</p>
        </div>
        <div className="comment-meta">
          <span>{formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}</span>
          {depth === 0 && (
            <button onClick={() => setReplyTo({ id: c.id, name: `${c.user.firstName} ${c.user.lastName}` })}>
              Reply
            </button>
          )}
        </div>
        {c.replies?.map(r => renderComment(r, 1))}
      </div>
    </div>
  );

  return (
    <div className="post-card card">
      <div className="post-header">
        <Link to={`/profile/${post.author.id}`} className="post-author-link">
          <Avatar user={post.author} size="md" />
          <div>
            <div className="post-author-name">{post.author.firstName} {post.author.lastName}</div>
            {post.author.headline && <div className="post-author-headline">{post.author.headline}</div>}
            <div className="post-time">{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</div>
          </div>
        </Link>
        {isOwner && (
          <div className="post-menu-wrap">
            <button className="post-menu-btn" onClick={() => setShowMenu(!showMenu)}>•••</button>
            {showMenu && (
              <div className="post-menu">
                <button className="post-menu-item" onClick={() => { setShowMenu(false); handleDelete(); }}>Delete</button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="post-content">
        {post.postType === 'ARTICLE' && post.title && (
          <h3 className="post-article-title">{post.title}</h3>
        )}
        {post.content && <p className="post-text">{post.content}</p>}
        {post.imageUrl && (
          <img src={post.imageUrl.startsWith('http') ? post.imageUrl : `http://localhost:8080/api${post.imageUrl}`}
            alt="post" className="post-image" />
        )}
      </div>

      <div className="post-stats">
        {post.likeCount > 0 && <span>👍 {post.likeCount}</span>}
        {post.commentCount > 0 && (
          <button onClick={() => setShowComments(!showComments)}>
            {post.commentCount} comment{post.commentCount !== 1 ? 's' : ''}
          </button>
        )}
        {post.shareCount > 0 && <span>{post.shareCount} share{post.shareCount !== 1 ? 's' : ''}</span>}
      </div>

      <div className="post-actions">
        <button className={`action-btn ${post.likedByCurrentUser ? 'liked' : ''}`} onClick={handleLike}>
          <svg viewBox="0 0 24 24" fill={post.likedByCurrentUser ? 'currentColor' : 'none'}
            stroke="currentColor" strokeWidth="2" width="18" height="18">
            <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z"/>
            <path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/>
          </svg>
          Like
        </button>
        <button className="action-btn" onClick={() => setShowComments(!showComments)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
          Comment
        </button>
        <button className={`action-btn ${post.sharedByCurrentUser ? 'shared' : ''}`} onClick={() => setShowShare(!showShare)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
            <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
          </svg>
          Share
        </button>
      </div>

      {showShare && (
        <div className="share-panel">
          <textarea className="form-input form-textarea" value={shareComment}
            onChange={e => setShareComment(e.target.value)}
            placeholder="Add a comment to your share (optional)..." style={{ minHeight: 70 }} />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => setShowShare(false)}>Cancel</button>
            <button className="btn btn-primary btn-sm" onClick={handleShare}>Share post</button>
          </div>
        </div>
      )}

      {showComments && (
        <div className="comments-section">
          {post.comments?.map(c => renderComment(c))}
          <div className="comment-input-row">
            <Avatar user={user!} size="sm" />
            <div className="comment-input-wrap">
              {replyTo && (
                <div className="reply-indicator">
                  Replying to {replyTo.name}
                  <button onClick={() => setReplyTo(null)}>×</button>
                </div>
              )}
              <div style={{ display: 'flex', gap: 8 }}>
                <input className="form-input" style={{ flex: 1 }}
                  value={commentText} onChange={e => setCommentText(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleComment()}
                  placeholder="Add a comment..." />
                <button className="btn btn-primary btn-sm" onClick={handleComment} disabled={loading || !commentText.trim()}>
                  Post
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PostCard;
