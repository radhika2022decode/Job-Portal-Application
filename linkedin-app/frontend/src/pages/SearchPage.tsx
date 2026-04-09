import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { userService, connectionService } from '../services';
import { User } from '../types';
import Avatar from '../components/common/Avatar';
import './SearchPage.css';

const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [results, setResults] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query) return;
    setLoading(true);
    userService.search(query)
      .then(setResults)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [query]);

  const handleConnect = async (userId: number, status: string) => {
    if (status !== 'NONE') return;
    try {
      await connectionService.send(userId);
      setResults(prev => prev.map(u => u.id === userId ? { ...u, connectionStatus: 'PENDING_SENT' } : u));
      alert('Connection request sent!');
    } catch (e: any) { alert(e.response?.data?.message || 'Error'); }
  };

  const connBtnLabel = (status?: string) => {
    switch (status) {
      case 'ACCEPTED': return 'Connected';
      case 'PENDING_SENT': return 'Pending';
      case 'PENDING_RECEIVED': return 'Respond';
      default: return 'Connect';
    }
  };

  return (
    <div className="search-page">
      <div className="search-header card card-padded">
        <h2>Search results for "<strong>{query}</strong>"</h2>
        <p className="text-secondary text-sm">{results.length} people found</p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60 }}><span className="spinner" /></div>
      ) : results.length === 0 && query ? (
        <div className="card card-padded" style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: 48 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
          <p style={{ fontSize: 16 }}>No results found for "{query}"</p>
          <p className="text-sm" style={{ marginTop: 4 }}>Try searching with different keywords</p>
        </div>
      ) : (
        <div className="search-results">
          {results.map(user => (
            <div key={user.id} className="search-result-card card card-padded">
              <Link to={`/profile/${user.id}`} className="search-result-profile">
                <Avatar user={user} size="lg" />
                <div className="search-result-info">
                  <div className="search-result-name">{user.firstName} {user.lastName}</div>
                  {user.headline && <div className="search-result-headline">{user.headline}</div>}
                  {user.location && <div className="search-result-meta">📍 {user.location}</div>}
                  {user.connectionCount !== undefined && (
                    <div className="search-result-meta">{user.connectionCount} connections</div>
                  )}
                </div>
              </Link>
              <div className="search-result-actions">
                <Link to={`/profile/${user.id}`} className="btn btn-outline btn-sm">View Profile</Link>
                {user.connectionStatus !== 'ACCEPTED' && (
                  <button
                    className={`btn btn-sm ${user.connectionStatus === 'NONE' || !user.connectionStatus ? 'btn-primary' : 'btn-ghost'}`}
                    disabled={user.connectionStatus === 'PENDING_SENT'}
                    onClick={() => handleConnect(user.id, user.connectionStatus || 'NONE')}>
                    {connBtnLabel(user.connectionStatus)}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchPage;
