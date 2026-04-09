import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { postService } from '../../services';
import { Post } from '../../types';
import Avatar from '../common/Avatar';
import './CreatePost.css';

interface Props { onCreated: (post: Post) => void; }

const CreatePost: React.FC<Props> = ({ onCreated }) => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [postType, setPostType] = useState<'POST' | 'ARTICLE'>('POST');
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [articleContent, setArticleContent] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!content.trim() && !articleContent.trim()) return;
    setLoading(true);
    try {
      const post = await postService.create({ content, postType, title: postType === 'ARTICLE' ? title : undefined, articleContent: postType === 'ARTICLE' ? articleContent : undefined, published: true });
      onCreated(post);
      setOpen(false); setContent(''); setTitle(''); setArticleContent('');
    } catch {}
    setLoading(false);
  };

  return (
    <div className="create-post card card-padded">
      {!open ? (
        <div className="create-post-trigger">
          <Avatar user={user!} size="md" />
          <button className="create-post-btn" onClick={() => setOpen(true)}>
            Start a post
          </button>
        </div>
      ) : (
        <div className="create-post-editor">
          <div className="editor-header">
            <div className="flex items-center gap-2">
              <Avatar user={user!} size="md" />
              <div>
                <div className="font-semibold">{user?.firstName} {user?.lastName}</div>
                <div className="text-xs text-muted">Post to connections</div>
              </div>
            </div>
            <button className="btn-close" onClick={() => setOpen(false)}>×</button>
          </div>

          <div className="editor-tabs">
            {(['POST', 'ARTICLE'] as const).map(t => (
              <button key={t} className={`editor-tab ${postType === t ? 'active' : ''}`} onClick={() => setPostType(t)}>
                {t === 'POST' ? '📝 Post' : '📄 Article'}
              </button>
            ))}
          </div>

          {postType === 'ARTICLE' && (
            <input className="form-input" value={title} onChange={e => setTitle(e.target.value)}
              placeholder="Article title..." style={{ marginBottom: 10, fontWeight: 600, fontSize: 17 }} />
          )}

          <textarea
            className="form-input form-textarea editor-textarea"
            value={postType === 'POST' ? content : articleContent}
            onChange={e => postType === 'POST' ? setContent(e.target.value) : setArticleContent(e.target.value)}
            placeholder={postType === 'POST' ? "What do you want to talk about?" : "Write your article content..."}
            style={{ minHeight: postType === 'ARTICLE' ? 200 : 120 }}
          />

          <div className="editor-footer">
            <span className="text-xs text-muted">{(postType === 'POST' ? content : articleContent).length} chars</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-ghost btn-sm" onClick={() => setOpen(false)}>Cancel</button>
              <button className="btn btn-primary btn-sm" onClick={handleSubmit} disabled={loading || (!content.trim() && !articleContent.trim())}>
                {loading ? <span className="spinner" style={{width:14,height:14}}/> : 'Post'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreatePost;
