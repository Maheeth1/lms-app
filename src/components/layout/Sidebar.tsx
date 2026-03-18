// src/components/layout/Sidebar.tsx
'use client';
import React from 'react';
import type { User } from '@/types';
import Icon from '@/components/ui/Icon';
import { Avatar } from '@/components/ui';

type PageId = string;

interface NavItem {
  id: PageId;
  label: string;
  icon: React.ComponentProps<typeof Icon>['name'];
  badge?: number;
  section: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard',     label: 'Dashboard',     icon: 'dashboard',     section: 'Overview' },
  { id: 'employees',     label: 'Employees',      icon: 'users',         section: 'Management' },
  { id: 'courses',       label: 'Courses',        icon: 'courses',       section: 'Management' },
  { id: 'quizzes',       label: 'Quizzes',        icon: 'quiz',          section: 'Management' },
  { id: 'enrollments',   label: 'Enrollments',    icon: 'enrollment',    section: 'Management' },
  { id: 'certificates',  label: 'Certificates',   icon: 'certificate',   section: 'Management' },
  { id: 'announcements', label: 'Announcements',  icon: 'announcement',  section: 'Communication' },
  { id: 'reports',       label: 'Reports',        icon: 'report',        section: 'Analytics' },
  { id: 'leaderboard',   label: 'Leaderboard',    icon: 'trophy',        section: 'Engagement' },
  { id: 'settings',      label: 'Settings',       icon: 'settings',      section: 'System' },
];

interface SidebarProps {
  user: User;
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  onLogout: () => void;
  overdueCount?: number;
}

const Sidebar: React.FC<SidebarProps> = ({ user, activePage, onNavigate, onLogout, overdueCount }) => {
  const sections = [...new Set(NAV_ITEMS.map(n => n.section))];

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-mark">L</div>
        <div>
          <div className="logo-name">LearnOS</div>
          <div className="logo-tagline">LMS Platform</div>
        </div>
      </div>

      <nav style={{ flex: 1, paddingTop: 8, paddingBottom: 8 }}>
        {sections.map(section => (
          <React.Fragment key={section}>
            <div className="nav-section-label">{section}</div>
            {NAV_ITEMS.filter(n => n.section === section).map(item => {
              const badge = item.id === 'reports' && overdueCount ? overdueCount : item.badge;
              return (
                <button
                  key={item.id}
                  className={`nav-item ${activePage === item.id ? 'active' : ''}`}
                  onClick={() => onNavigate(item.id)}
                >
                  <Icon name={item.icon} size={17} />
                  {item.label}
                  {badge ? <span className="nav-badge">{badge}</span> : null}
                </button>
              );
            })}
          </React.Fragment>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-card" onClick={onLogout} title="Logout">
          <Avatar name={user.name} size="md" />
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <div className="user-name truncate">{user.name}</div>
            <div className="user-email truncate">{user.email}</div>
          </div>
          <Icon name="logout" size={16} color="var(--text-3)" />
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
