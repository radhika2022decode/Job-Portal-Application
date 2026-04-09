import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { notificationService } from '../services';
import { Notification } from '../types';
import Avatar from '../components/common/Avatar';
import { formatDistanceToNow } from 'date-fns';
import './NotificationsPage.css';

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    notificationService.getAll()
      .then(setNotifications)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleMarkRead = async (id: number) => {
    try {
      await notificationService.markRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch {}
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch {}
  };

  const getIcon = (type: string) => {
    const icons: Record<string, string> = {
      CONNECTION_REQUEST: '🤝', CONNECTION_ACCEPTED: '✅',
      POST_LIKED: '👍', POST_COMMENTED: '💬', POST_SHARED: '🔁',
      JOB_APPLICATION_STATUS: '💼', PROFILE_VIEW: '👁️', NEW_JOB: '📋'
    };
    return icons[type] || '🔔';
  };

  const getLink = (n: Notification) => {
    if (n.referenceType === 'POST') return `/feed`;
    if (n.referenceType === 'CONNECTION') return `/connections`;
    return '#';
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  if (loading) return <div style={{ textAlign: 'center', padding: 60 }}><span className="spinner" /></div>;

  return (
    <div className="notifications-page">
      <div className="notif-header card card-padded">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1>Notifications</h1>
            {unreadCount > 0 && <p className="text-sm text-secondary">{unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}</p>}
          </div>
          {unreadCount > 0 && (
            <button className="btn btn-outline btn-sm" onClick={handleMarkAllRead}>Mark all as read</button>
          )}
        </div>
      </div>

      {notifications.length === 0 ? (
        <div className="card card-padded" style={{ textAlign: 'center', padding: 48, color: 'var(--text-secondary)' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🔔</div>
          <p style={{ fontSize: 16 }}>No notifications yet</p>
          <p className="text-sm" style={{ marginTop: 4 }}>You'll be notified when something happens</p>
        </div>
      ) : (
        <div className="card">
          {notifications.map((n, i) => (
            <div key={n.id}
              className={`notif-item ${!n.read ? 'unread' : ''}`}
              onClick={() => !n.read && handleMarkRead(n.id)}>
              <div className="notif-icon-wrap">
                <span className="notif-type-icon">{getIcon(n.type)}</span>
                {n.actor && <Avatar user={n.actor} size="sm" className="notif-actor-avatar" />}
              </div>
              <div className="notif-content">
                <p className="notif-message">{n.message}</p>
                <div className="notif-meta">
                  <span>{formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}</span>
                  {!n.read && <span className="notif-unread-dot" />}
                </div>
              </div>
              <Link to={getLink(n)} className="notif-link" onClick={e => e.stopPropagation()}>
                View →
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
