// src/app/page.tsx
'use client';
import React, { useState, useEffect, useCallback } from 'react';
import type { User } from '@/types';
import { authApi } from '@/lib/api/client';

import LoginPage       from '@/components/auth/LoginPage';
import Sidebar         from '@/components/layout/Sidebar';
import Topbar          from '@/components/layout/Topbar';
import DashboardPage   from '@/components/dashboard/DashboardPage';
import EmployeesPage   from '@/components/employees/EmployeesPage';
import CoursesPage     from '@/components/courses/CoursesPage';
import QuizzesPage     from '@/components/quizzes/QuizzesPage';
import EnrollmentsPage from '@/components/enrollments/EnrollmentsPage';
import CertificatesPage from '@/components/certificates/CertificatesPage';
import AnnouncementsPage from '@/components/announcements/AnnouncementsPage';
import ReportsPage     from '@/components/reports/ReportsPage';
import LeaderboardPage from '@/components/leaderboard/LeaderboardPage';
import SettingsPage    from '@/components/settings/SettingsPage';

const SEARCH_PAGES = new Set(['employees', 'courses', 'quizzes']);

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [page, setPage] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [bootLoading, setBootLoading] = useState(true);

  // Restore session on mount
  useEffect(() => {
    const token = localStorage.getItem('lms_token');
    if (token) {
      authApi.getMe()
        .then(res => { if (res.success) setUser(res.data); })
        .catch(() => localStorage.removeItem('lms_token'))
        .finally(() => setBootLoading(false));
    } else {
      setBootLoading(false);
    }
  }, []);

  const handleLogin = useCallback((u: User, token: string) => {
    setUser(u);
  }, []);

  const handleLogout = useCallback(async () => {
    await authApi.logout();
    localStorage.removeItem('lms_token');
    setUser(null);
    setPage('dashboard');
  }, []);

  const handleNavigate = useCallback((p: string) => {
    setPage(p);
    setSearchQuery('');
  }, []);

  const handleSearch = useCallback((q: string) => {
    setSearchQuery(q);
  }, []);

  if (bootLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--bg)' }}>
        <div className="spinner" style={{ width: 36, height: 36 }} />
      </div>
    );
  }

  if (!user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  const renderPage = () => {
    switch (page) {
      case 'dashboard':     return <DashboardPage />;
      case 'employees':     return <EmployeesPage />;
      case 'courses':       return <CoursesPage />;
      case 'quizzes':       return <QuizzesPage />;
      case 'enrollments':   return <EnrollmentsPage />;
      case 'certificates':  return <CertificatesPage />;
      case 'announcements': return <AnnouncementsPage />;
      case 'reports':       return <ReportsPage />;
      case 'leaderboard':   return <LeaderboardPage />;
      case 'settings':      return <SettingsPage user={user} />;
      default:              return <DashboardPage />;
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        user={user}
        activePage={page}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
        overdueCount={12}
      />
      <div className="main-area">
        <Topbar
          page={page}
          onSearch={SEARCH_PAGES.has(page) ? handleSearch : undefined}
        />
        <main className="page-content">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}
