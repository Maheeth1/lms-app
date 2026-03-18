// src/components/reports/ReportsPage.tsx
'use client';
import React, { useState } from 'react';
import { useFetch } from '@/lib/hooks/useFetch';
import { reportApi } from '@/lib/api/client';
import type { CompletionReport, OverdueReport, EngagementReport } from '@/types';
import Icon from '@/components/ui/Icon';
import { Tabs, ProgressBar, Empty, Spinner, Toast } from '@/components/ui';

const TABS = [
  { key: 'completion', label: 'Completion' },
  { key: 'overdue',    label: 'Overdue'    },
  { key: 'engagement', label: 'Engagement' },
  { key: 'heatmap',   label: 'Login Heatmap' },
];

const ReportsPage: React.FC = () => {
  const [tab, setTab] = useState('completion');
  const [toast, setToast] = useState<string | null>(null);

  const { data: completion, loading: loadC } = useFetch<CompletionReport[]>(() => reportApi.getCompletion());
  const { data: overdue,    loading: loadO } = useFetch<OverdueReport[]>  (() => reportApi.getOverdue());
  const { data: engagement, loading: loadE } = useFetch<EngagementReport[]>(() => reportApi.getEngagement());

  const handleExport = async () => {
    await reportApi.export('csv', tab);
    setToast('Export queued — check your email'); setTimeout(() => setToast(null), 3000);
  };

  // Stable heatmap values (seeded)
  const heatValues = Array.from({ length: 28 }, (_, i) =>
    [0.3, 0.7, 0.9, 0.5, 0.8, 0.1, 0.2, 0.6, 0.4, 0.95, 0.3, 0.7, 0.5, 0.8,
     0.2, 0.9, 0.4, 0.6, 0.8, 0.3, 0.1, 0.5, 0.7, 0.9, 0.4, 0.6, 0.2, 0.8][i]
  );

  const barColors = [
    'var(--success)', 'var(--accent)', 'var(--accent-2)',
    'var(--warning)', 'var(--info)', 'var(--text-3)',
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <Tabs tabs={TABS} active={tab} onChange={setTab} />
        <button className="btn btn-secondary btn-sm" onClick={handleExport}>
          <Icon name="download" size={14} /> Export CSV
        </button>
      </div>

      {/* Completion */}
      {tab === 'completion' && (
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Course Completion Rates</div>
              <div className="card-subtitle">All courses · current period</div>
            </div>
          </div>
          {loadC ? <Spinner /> : !completion?.length ? <Empty /> : (
            completion.map((c, i) => (
              <div key={c.courseId} className="report-row">
                <div className="report-label">{c.courseName}</div>
                <div className="report-track">
                  <div className="report-fill" style={{ width: `${c.rate}%`, background: barColors[i % barColors.length] }} />
                </div>
                <div className="report-val">{c.rate}%</div>
                <div style={{ fontSize: 11, color: 'var(--text-3)', minWidth: 120, textAlign: 'right' }}>
                  {c.completed}/{c.enrolled} · avg {c.avgScore}%
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Overdue */}
      {tab === 'overdue' && (
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Overdue Enrollments</div>
              <div className="card-subtitle">Employees who have exceeded their deadline</div>
            </div>
          </div>
          {loadO ? <Spinner /> : !overdue?.length ? <Empty icon="✅" message="No overdue courses!" /> : (
            <>
              {overdue.map(o => (
                <div key={o.employeeId + o.course} className="overdue-item">
                  <div style={{ textAlign: 'center', minWidth: 56 }}>
                    <div className="overdue-days">{o.daysOverdue}d</div>
                    <div style={{ fontSize: 10, color: 'var(--danger)', opacity: 0.8 }}>overdue</div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{o.employee}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 3 }}>{o.course}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>Deadline: {o.deadline}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{o.dept}</div>
                    <button className="btn btn-primary btn-xs" style={{ marginTop: 6 }}>
                      <Icon name="send" size={12} /> Send Reminder
                    </button>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      )}

      {/* Engagement */}
      {tab === 'engagement' && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">Employee Engagement</div>
            <div className="card-subtitle">Login frequency & time spent</div>
          </div>
          {loadE ? <Spinner /> : !engagement?.length ? <Empty /> : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Employee</th><th>Department</th>
                    <th>Logins (30d)</th><th>Time Spent</th>
                    <th>Engagement</th><th>Last Active</th>
                  </tr>
                </thead>
                <tbody>
                  {engagement.map(e => {
                    const maxHours = 30;
                    const pct = Math.min(100, (e.timeSpentHours / maxHours) * 100);
                    return (
                      <tr key={e.employeeId}>
                        <td style={{ fontWeight: 600 }}>{e.employee}</td>
                        <td style={{ color: 'var(--text-3)', fontSize: 13 }}>{e.dept}</td>
                        <td style={{ textAlign: 'center' }}>{e.loginCount}</td>
                        <td style={{ color: 'var(--accent)', fontWeight: 600 }}>{e.timeSpentHours}h</td>
                        <td>
                          <div className="flex items-center gap-8" style={{ minWidth: 120 }}>
                            <ProgressBar value={pct} variant={pct > 70 ? 'success' : pct > 40 ? 'default' : 'warning'} />
                            <span style={{ fontSize: 12, color: 'var(--text-3)', minWidth: 32 }}>{Math.round(pct)}%</span>
                          </div>
                        </td>
                        <td style={{ fontSize: 12, color: 'var(--text-3)' }}>{e.lastActive}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Heatmap */}
      {tab === 'heatmap' && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">Login Activity Heatmap</div>
            <div className="card-subtitle">4 weeks · Mon–Sun columns</div>
          </div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
              <div key={d} style={{ flex: 1, textAlign: 'center', fontSize: 11, color: 'var(--text-3)', fontWeight: 600 }}>{d}</div>
            ))}
          </div>
          <div className="heatmap">
            {heatValues.map((v, i) => (
              <div key={i} className="heatmap-day"
                title={`~${Math.round(v * 60)} logins`}
                style={{ background: `rgba(61, 142, 248, ${0.06 + v * 0.7})` }}
              />
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 16 }}>
            <span style={{ fontSize: 11, color: 'var(--text-3)' }}>Less</span>
            {[0.1, 0.3, 0.5, 0.7, 0.9].map(v => (
              <div key={v} style={{ width: 18, height: 18, borderRadius: 4, background: `rgba(61, 142, 248, ${0.06 + v * 0.7})` }} />
            ))}
            <span style={{ fontSize: 11, color: 'var(--text-3)' }}>More</span>
          </div>
        </div>
      )}

      {toast && <Toast message={toast} type="success" />}
    </div>
  );
};

export default ReportsPage;
