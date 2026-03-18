// src/components/dashboard/DashboardPage.tsx
'use client';
import React from 'react';
import { useFetch, usePoll } from '@/lib/hooks/useFetch';
import { dashboardApi, reportApi } from '@/lib/api/client';
import Icon from '@/components/ui/Icon';
import { StatCard, ProgressBar, Spinner } from '@/components/ui';
import type { DashboardStats, LiveStats, OverdueReport } from '@/types';

const DashboardPage: React.FC = () => {
  const { data: stats, loading: statsLoading } = useFetch<DashboardStats>(() => dashboardApi.getStats());
  const { data: live } = usePoll<LiveStats>(() => dashboardApi.getLive(), 8000);
  const { data: overdue } = useFetch<OverdueReport[]>(() => reportApi.getOverdue());

  return (
    <div>
      {/* KPI Cards */}
      <div className="stat-grid section">
        <StatCard
          label="Active Users"
          value={statsLoading ? '…' : (stats?.activeUsers ?? 0).toLocaleString()}
          change="12% this month"
          changeUp={true}
          color="var(--accent)"
          icon={<Icon name="users" size={22} color="var(--accent)" />}
        />
        <StatCard
          label="Completion Rate"
          value={statsLoading ? '…' : `${stats?.completionRate ?? 0}%`}
          change="4 pts this month"
          changeUp={true}
          color="var(--success)"
          icon={<Icon name="chart" size={22} color="var(--success)" />}
        />
        <StatCard
          label="Certificates Issued"
          value={statsLoading ? '…' : (stats?.certificatesIssued ?? 0).toLocaleString()}
          change="22 this week"
          changeUp={true}
          color="var(--warning)"
          icon={<Icon name="certificate" size={22} color="var(--warning)" />}
        />
        <StatCard
          label="Overdue Courses"
          value={statsLoading ? '…' : (stats?.overdueCount ?? 0)}
          change="Needs attention"
          changeUp={false}
          color="var(--danger)"
          icon={<Icon name="alert" size={22} color="var(--danger)" />}
        />
      </div>

      {/* Second row */}
      <div className="stat-grid section" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <StatCard
          label="Total Employees"
          value={statsLoading ? '…' : (stats?.totalEmployees ?? 0).toLocaleString()}
          change="16 new this month"
          changeUp={true}
          color="var(--accent-2)"
          icon={<Icon name="user" size={22} color="var(--accent-2)" />}
        />
        <StatCard
          label="Published Courses"
          value={statsLoading ? '…' : (stats?.publishedCourses ?? 0)}
          change="4 in draft"
          changeUp={true}
          color="var(--info)"
          icon={<Icon name="courses" size={22} color="var(--info)" />}
        />
        <StatCard
          label="Active Quizzes"
          value="5"
          change="All quizzes live"
          changeUp={true}
          color="var(--accent)"
          icon={<Icon name="quiz" size={22} color="var(--accent)" />}
        />
      </div>

      <div className="grid-2 section">
        {/* Live Activity */}
        <div className="live-card">
          <div className="card-header">
            <div>
              <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="pulse-dot" />
                Live Activity
              </div>
              <div className="card-subtitle">Polling every 8 seconds</div>
            </div>
          </div>

          <div className="live-stat-row">
            <div style={{ color: 'var(--accent)', width: 32, display: 'flex', alignItems: 'center' }}>
              <Icon name="users" size={18} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 2 }}>Users Online</div>
              <div className="live-stat-val">{live?.onlineUsers ?? '—'}</div>
            </div>
          </div>

          <div className="live-stat-row">
            <div style={{ color: 'var(--success)', width: 32, display: 'flex', alignItems: 'center' }}>
              <Icon name="book" size={18} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 2 }}>Active Lessons</div>
              <div className="live-stat-val">{live?.activeLessons ?? '—'}</div>
            </div>
          </div>

          <div className="live-stat-row">
            <div style={{ color: 'var(--warning)', width: 32, display: 'flex', alignItems: 'center' }}>
              <Icon name="quiz" size={18} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 2 }}>Quizzes In Progress</div>
              <div className="live-stat-val">{live?.quizzesInProgress ?? '—'}</div>
            </div>
          </div>

          {/* Recent completions */}
          {live?.recentCompletions && live.recentCompletions.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', letterSpacing: '0.8px', textTransform: 'uppercase', marginBottom: 10 }}>
                Recent Completions
              </div>
              {live.recentCompletions.map(c => (
                <div key={c.id} className="completion-item">
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--success)', flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <span style={{ fontSize: 13, fontWeight: 500 }}>{c.employeeName}</span>
                    <span style={{ fontSize: 12, color: 'var(--text-3)' }}> · {c.courseName}</span>
                  </div>
                  <span style={{ fontSize: 11, color: 'var(--text-3)' }}>{c.completedAt}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Overdue */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Overdue Courses</div>
              <div className="card-subtitle">{overdue?.length ?? 0} employees need attention</div>
            </div>
            <Icon name="alert" size={18} color="var(--danger)" />
          </div>

          {!overdue ? (
            <Spinner />
          ) : overdue.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text-3)', fontSize: 13 }}>
              🎉 No overdue courses!
            </div>
          ) : (
            overdue.slice(0, 4).map(o => (
              <div key={o.employeeId + o.course} className="overdue-item">
                <div style={{ textAlign: 'center', minWidth: 52 }}>
                  <div className="overdue-days">{o.daysOverdue}d</div>
                  <div style={{ fontSize: 10, color: 'var(--danger)', opacity: 0.7 }}>overdue</div>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{o.employee}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>{o.course}</div>
                </div>
                <span style={{ fontSize: 11, color: 'var(--text-3)' }}>{o.dept}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Completion Chart */}
      <div className="card section">
        <div className="card-header">
          <div>
            <div className="card-title">Course Completion Rates</div>
            <div className="card-subtitle">All published courses</div>
          </div>
          <button className="btn btn-secondary btn-sm">
            <Icon name="download" size={14} /> Export
          </button>
        </div>

        {[
          { label: 'Data Privacy & GDPR', val: 70, color: 'var(--success)' },
          { label: 'Leadership Essentials', val: 73, color: 'var(--accent)' },
          { label: 'React Advanced Patterns', val: 65, color: 'var(--accent-2)' },
          { label: 'Sales Negotiation Mastery', val: 53, color: 'var(--warning)' },
          { label: 'Financial Modelling Basics', val: 55, color: 'var(--info)' },
        ].map(row => (
          <div key={row.label} className="report-row">
            <div className="report-label">{row.label}</div>
            <div className="report-track">
              <div className="report-fill" style={{ width: `${row.val}%`, background: row.color }} />
            </div>
            <div className="report-val">{row.val}%</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DashboardPage;
