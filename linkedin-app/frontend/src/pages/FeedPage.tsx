import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { postService, connectionService } from '../services';
import { Post, Connection } from '../types';
import { useAuth } from '../context/AuthContext';
import PostCard from '../components/posts/PostCard';
import CreatePost from '../components/posts/CreatePost';
import Avatar from '../components/common/Avatar';
import './FeedPage.css';

const FeedPage = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [suggestions, setSuggestions] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const loadPosts = useCallback(async (p = 0) => {
    try {
      const data = await postService.getFeed(p, 10);
      if (p === 0) setPosts(data.content);
      else setPosts(prev => [...prev, ...data.content]);
      setHasMore(!data.last);
    } catch {
      const data = await postService.getAll(p, 10);
      if (p === 0) setPosts(data.content);
      else setPosts(prev => [...prev, ...data.content]);
      setHasMore(!data.last);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    loadPosts(0).finally(() => setLoading(false));
    connectionService.getSuggestions().then(setSuggestions).catch(() => {});
  }, [loadPosts]);

  const loadMore = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    const nextPage = page + 1;
    await loadPosts(nextPage);
    setPage(nextPage);
    setLoadingMore(false);
  };

  const handleConnect = async (userId: number) => {
    try {
      await connectionService.send(userId);
      setSuggestions(prev => prev.filter(s => s.user.id !== userId));
      alert('Connection request sent!');
    } catch (e: any) { alert(e.response?.data?.message || 'Error'); }
  };

  return (
    <div className="feed-layout">
      <aside className="feed-sidebar-left">
        <div className="card">
          <div className="profile-card-cover">
            {user?.coverImage && <img src={user.coverImage.startsWith('http') ? user.coverImage : `http://localhost:8080/api${user.coverImage}`} alt="cover" />}
          </div>
          <div className="profile-card-body">
            <Link to={`/profile/${user?.id}`}>
              <Avatar user={user!} size="xl" className="profile-card-avatar" />
            </Link>
            <Link to={`/profile/${user?.id}`} className="profile-card-name">
              {user?.firstName} {user?.lastName}
            </Link>
            <p className="profile-card-headline">{user?.headline || 'Add a headline'}</p>
            <div className="divider" />
            <div className="profile-card-stats">
              <Link to="/connections">
                <span>Connections</span>
                <strong>{user?.connectionCount || 0}</strong>
              </Link>
            </div>
          </div>
        </div>
      </aside>

      <section className="feed-main">
        <CreatePost onCreated={p => setPosts(prev => [p, ...prev])} />
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}><span className="spinner" /></div>
        ) : posts.length === 0 ? (
          <div className="card card-padded" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
            <p style={{ fontSize: 16, marginBottom: 8 }}>No posts yet.</p>
            <p>Connect with people to see their posts in your feed!</p>
          </div>
        ) : (
          <>
            {posts.map(post => (
              <PostCard key={post.id} post={post}
                onUpdate={updated => setPosts(prev => prev.map(p => p.id === updated.id ? updated : p))}
                onDelete={id => setPosts(prev => prev.filter(p => p.id !== id))} />
            ))}
            {hasMore && (
              <div style={{ textAlign: 'center', padding: 16 }}>
                <button className="btn btn-outline" onClick={loadMore} disabled={loadingMore}>
                  {loadingMore ? <span className="spinner" style={{width:16,height:16}}/> : 'Load more'}
                </button>
              </div>
            )}
          </>
        )}
      </section>

      <aside className="feed-sidebar-right">
        {suggestions.length > 0 && (
          <div className="card card-padded">
            <h4 style={{ font: '600 14px var(--font-sans)', marginBottom: 14 }}>People you may know</h4>
            {suggestions.slice(0, 5).map(s => (
              <div key={s.user.id} className="suggestion-item">
                <Link to={`/profile/${s.user.id}`} style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
                  <Avatar user={s.user} size="sm" />
                  <div style={{ minWidth: 0 }}>
                    <div className="font-semibold text-sm truncate">{s.user.firstName} {s.user.lastName}</div>
                    {s.user.headline && <div className="text-xs text-muted truncate">{s.user.headline}</div>}
                  </div>
                </Link>
                <button className="btn btn-outline btn-sm" onClick={() => handleConnect(s.user.id)}>Connect</button>
              </div>
            ))}
            <Link to="/connections" className="btn btn-ghost btn-sm w-full" style={{ marginTop: 10, justifyContent: 'center' }}>
              View all
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
};

export default FeedPage;
