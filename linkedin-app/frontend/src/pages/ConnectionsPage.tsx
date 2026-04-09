import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { connectionService } from '../services';
import { Connection } from '../types';
import Avatar from '../components/common/Avatar';
import './ConnectionsPage.css';

const ConnectionsPage = () => {
  const [tab, setTab] = useState<'connections' | 'pending' | 'suggestions'>('connections');
  const [connections, setConnections] = useState<Connection[]>([]);
  const [pending, setPending] = useState<Connection[]>([]);
  const [suggestions, setSuggestions] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([
      connectionService.getMy(),
      connectionService.getPending(),
      connectionService.getSuggestions()
    ]).then(([c, p, s]) => {
      setConnections(c);
      setPending(p);
      setSuggestions(s);
    }).finally(() => setLoading(false));
  }, []);

  const handleAccept = async (id: number) => {
    try {
      await connectionService.accept(id);
      const updated = await connectionService.getMy();
      setConnections(updated);
      setPending(prev => prev.filter(c => c.id !== id));
      alert('Connection accepted!');
    } catch {}
  };

  const handleReject = async (id: number) => {
    try {
      await connectionService.reject(id);
      setPending(prev => prev.filter(c => c.id !== id));
    } catch {}
  };

  const handleConnect = async (userId: number) => {
    try {
      await connectionService.send(userId);
      setSuggestions(prev => prev.filter(s => s.user.id !== userId));
      alert('Connection request sent!');
    } catch (e: any) { alert(e.response?.data?.message || 'Error'); }
  };

  const handleRemove = async (id: number) => {
    if (!window.confirm('Remove this connection?')) return;
    try {
      await connectionService.remove(id);
      setConnections(prev => prev.filter(c => c.id !== id));
    } catch {}
  };

  const filteredConnections = connections.filter(c =>
    `${c.user.firstName} ${c.user.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.user.headline || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) return <div style={{ textAlign: 'center', padding: 60 }}><span className="spinner" /></div>;

  return (
    <div className="connections-page">
      <div className="connections-tabs card">
        {[['connections', `My Network (${connections.length})`], ['pending', `Pending (${pending.length})`], ['suggestions', 'People You May Know']].map(([key, label]) => (
          <button key={key} className={`conn-tab ${tab === key ? 'active' : ''}`} onClick={() => setTab(key as any)}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'connections' && (
        <div>
          <div className="conn-search card card-padded">
            <input className="form-input" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              placeholder="🔍 Search your connections..." />
          </div>
          {filteredConnections.length === 0
            ? <div className="card card-padded" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                {searchQuery ? 'No connections found.' : 'No connections yet. Connect with people!'}
              </div>
            : <div className="conn-grid">
              {filteredConnections.map(c => (
                <div key={c.id} className="conn-card card card-padded">
                  <Link to={`/profile/${c.user.id}`} className="conn-card-profile">
                    <Avatar user={c.user} size="lg" />
                    <div className="conn-card-info">
                      <div className="conn-card-name">{c.user.firstName} {c.user.lastName}</div>
                      {c.user.headline && <div className="conn-card-headline">{c.user.headline}</div>}
                      {c.user.location && <div className="conn-card-meta">📍 {(c.user as any).location}</div>}
                    </div>
                  </Link>
                  <div className="conn-card-actions">
                    <Link to={`/profile/${c.user.id}`} className="btn btn-outline btn-sm">View Profile</Link>
                    <button className="btn btn-ghost btn-sm" onClick={() => handleRemove(c.id)}>Remove</button>
                  </div>
                </div>
              ))}
            </div>
          }
        </div>
      )}

      {tab === 'pending' && (
        <div>
          {pending.length === 0
            ? <div className="card card-padded" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No pending requests</div>
            : <div className="pending-list">
              {pending.map(c => (
                <div key={c.id} className="pending-item card card-padded">
                  <Link to={`/profile/${c.user.id}`} className="pending-profile">
                    <Avatar user={c.user} size="lg" />
                    <div>
                      <div className="conn-card-name">{c.user.firstName} {c.user.lastName}</div>
                      {c.user.headline && <div className="conn-card-headline">{c.user.headline}</div>}
                      <div className="conn-card-meta" style={{ marginTop: 4 }}>Wants to connect with you</div>
                    </div>
                  </Link>
                  <div className="pending-actions">
                    <button className="btn btn-primary btn-sm" onClick={() => handleAccept(c.id)}>Accept</button>
                    <button className="btn btn-outline btn-sm" onClick={() => handleReject(c.id)}>Decline</button>
                  </div>
                </div>
              ))}
            </div>
          }
        </div>
      )}

      {tab === 'suggestions' && (
        <div className="conn-grid">
          {suggestions.length === 0
            ? <div className="card card-padded" style={{ textAlign: 'center', color: 'var(--text-secondary)', gridColumn: '1/-1' }}>No suggestions available</div>
            : suggestions.map(s => (
              <div key={s.user.id} className="conn-card card card-padded">
                <Link to={`/profile/${s.user.id}`} className="conn-card-profile">
                  <Avatar user={s.user} size="lg" />
                  <div className="conn-card-info">
                    <div className="conn-card-name">{s.user.firstName} {s.user.lastName}</div>
                    {s.user.headline && <div className="conn-card-headline">{s.user.headline}</div>}
                  </div>
                </Link>
                <div className="conn-card-actions">
                  <button className="btn btn-primary btn-sm" onClick={() => handleConnect(s.user.id)}>Connect</button>
                  <Link to={`/profile/${s.user.id}`} className="btn btn-ghost btn-sm">View Profile</Link>
                </div>
              </div>
            ))
          }
        </div>
      )}
    </div>
  );
};

export default ConnectionsPage;
