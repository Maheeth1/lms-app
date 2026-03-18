// src/components/leaderboard/LeaderboardPage.tsx
'use client';
import React from 'react';
import type { LeaderboardEntry } from '@/types';
import { useFetch } from '@/lib/hooks/useFetch';
import { leaderboardApi } from '@/lib/api/client';
import { Avatar, Spinner, Empty } from '@/components/ui';
import Icon from '@/components/ui/Icon';

const RANK_EMOJI: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' };
const RANK_COLOR: Record<number, string> = {
  1: '#f59e0b', 2: '#9ca3af', 3: '#b45309',
};

const LeaderboardPage: React.FC = () => {
  const { data, loading } = useFetch<LeaderboardEntry[]>(() => leaderboardApi.list());
  const entries = data ?? [];

  const top3 = entries.slice(0, 3);
  const rest = entries.slice(3);

  return (
    <div style={{ maxWidth: 680 }}>
      <div className="flex items-center justify-between mb-20">
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700 }}>Organisation Leaderboard</h2>
          <p style={{ fontSize: 13, color: 'var(--text-3)', marginTop: 4 }}>Ranked by total learning points</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--success-dim)', border: '1px solid rgba(34,211,160,0.2)', borderRadius: 'var(--radius)', padding: '6px 12px' }}>
          <span className="pulse-dot" />
          <span style={{ fontSize: 12, color: 'var(--success)', fontWeight: 600 }}>Live Rankings</span>
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : entries.length === 0 ? (
        <Empty icon="🏆" message="No leaderboard data yet" />
      ) : (
        <>
          {/* Podium */}
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 16, marginBottom: 32 }}>
            {[top3[1], top3[0], top3[2]].filter(Boolean).map((entry, visualIdx) => {
              const heights = [120, 150, 100];
              const rankOrder = [2, 1, 3];
              const rank = rankOrder[visualIdx];
              return (
                <div key={entry!.userId} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                  <div style={{ fontSize: 24 }}>{RANK_EMOJI[rank]}</div>
                  <Avatar name={entry!.name} size="lg" />
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{entry!.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{entry!.dept}</div>
                  </div>
                  <div style={{
                    width: 90,
                    height: heights[visualIdx],
                    background: `linear-gradient(180deg, rgba(61,142,248,0.2), rgba(61,142,248,0.05))`,
                    border: '1px solid var(--border-light)',
                    borderBottom: 'none',
                    borderRadius: '8px 8px 0 0',
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'center',
                    paddingTop: 12,
                  }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700, color: RANK_COLOR[rank] ?? 'var(--accent)' }}>
                      #{rank}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Full list */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">Full Rankings</div>
              <div className="card-subtitle">All {entries.length} employees</div>
            </div>

            {entries.map(entry => (
              <div key={entry.userId} className="lb-row">
                <div className="lb-rank" style={{ color: RANK_COLOR[entry.rank] ?? 'var(--text-3)' }}>
                  {RANK_EMOJI[entry.rank] ?? `#${entry.rank}`}
                </div>
                <Avatar name={entry.name} size="sm" />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{entry.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>
                    {entry.dept} · {entry.completedCourses} courses · 🏅 {entry.badges} badges
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 700, color: 'var(--accent)' }}>
                    {entry.points.toLocaleString()}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-3)' }}>pts</div>
                </div>
              </div>
            ))}
          </div>

          {/* Points legend */}
          <div className="card" style={{ marginTop: 16 }}>
            <div className="card-title" style={{ marginBottom: 14 }}>How Points Are Earned</div>
            <div className="grid-2">
              {[
                { action: 'Complete a lesson', pts: '+10 pts', icon: 'book' },
                { action: 'Pass a quiz', pts: '+25 pts', icon: 'quiz' },
                { action: 'Complete a course', pts: '+100 pts', icon: 'courses' },
                { action: 'Submit an assignment', pts: '+15 pts', icon: 'report' },
              ].map(item => (
                <div key={item.action} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', background: 'var(--surface-2)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                  <Icon name={item.icon as any} size={18} color="var(--accent)" />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{item.action}</div>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--success)' }}>{item.pts}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default LeaderboardPage;
