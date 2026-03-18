// src/components/layout/Topbar.tsx
'use client';
import React, { useState, useEffect, useRef } from 'react';
import type { Notification } from '@/types';
import Icon from '@/components/ui/Icon';
import { notificationApi } from '@/lib/api/client';

const PAGE_TITLES: Record<string, string> = {
  dashboard: 'Dashboard', employees: 'Employees', courses: 'Courses',
  quizzes: 'Quizzes', enrollments: 'Enrollments', certificates: 'Certificates',
  announcements: 'Announcements', reports: 'Reports', leaderboard: 'Leaderboard',
  settings: 'Settings',
};

const NOTIF_COLORS: Record<string, string> = {
  completion: 'var(--success)',
  alert: 'var(--danger)',
  enrollment: 'var(--accent)',
  achievement: 'var(--warning)',
  message: 'var(--info)',
};

interface TopbarProps {
  page: string;
  onSearch?: (q: string) => void;
}

const Topbar: React.FC<TopbarProps> = ({ page, onSearch }) => {
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [panelOpen, setPanelOpen] = useState(false);
  const [search, setSearch] = useState('');
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    notificationApi.list().then(r => setNotifs(r.data));
  }, []);

  // Poll for new notifications every 30s
  useEffect(() => {
    const id = setInterval(() => {
      notificationApi.list().then(r => setNotifs(r.data));
    }, 30_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setPanelOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const unread = notifs.filter(n => !n.read).length;

  const handleMarkAll = async () => {
    await notificationApi.markAllRead();
    setNotifs(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleMarkOne = async (id: string) => {
    await notificationApi.markRead(id);
    setNotifs(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  return (
    <header className="topbar">
      <h1 className="topbar-title">{PAGE_TITLES[page] || page}</h1>
      <div className="topbar-spacer" />

      {onSearch && (
        <div className="search-box">
          <Icon name="search" size={16} />
          <input
            placeholder="Search…"
            value={search}
            onChange={e => { setSearch(e.target.value); onSearch(e.target.value); }}
          />
        </div>
      )}

      <div style={{ position: 'relative' }} ref={panelRef}>
        <button className="icon-btn" onClick={() => setPanelOpen(p => !p)} title="Notifications">
          <Icon name="bell" size={20} />
          {unread > 0 && <span className="notif-badge" />}
        </button>

        {panelOpen && (
          <div className="notif-panel">
            <div className="flex items-center justify-between mb-12">
              <span style={{ fontWeight: 700, fontSize: 14, fontFamily: 'var(--font-display)' }}>
                Notifications
                {unread > 0 && (
                  <span style={{ marginLeft: 8, background: 'var(--danger)', color: '#fff', fontSize: 10, borderRadius: 10, padding: '1px 6px' }}>
                    {unread}
                  </span>
                )}
              </span>
              {unread > 0 && (
                <button className="btn btn-ghost btn-xs" onClick={handleMarkAll}>
                  Mark all read
                </button>
              )}
            </div>
            {notifs.length === 0 ? (
              <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--text-3)', fontSize: 13 }}>
                No notifications
              </div>
            ) : (
              notifs.map(n => (
                <div
                  key={n.id}
                  className="notif-item"
                  style={{ opacity: n.read ? 0.55 : 1 }}
                  onClick={() => handleMarkOne(n.id)}
                >
                  <div className="notif-dot" style={{ background: NOTIF_COLORS[n.type] || 'var(--text-3)' }} />
                  <div>
                    <div style={{ fontSize: 13, color: 'var(--text)', lineHeight: 1.5 }}>{n.text}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>{n.time}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      <button className="icon-btn" title="Refresh page" onClick={() => window.location.reload()}>
        <Icon name="refresh" size={18} />
      </button>
    </header>
  );
};

export default Topbar;
