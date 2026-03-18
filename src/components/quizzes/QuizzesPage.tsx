// src/components/quizzes/QuizzesPage.tsx
'use client';
import React, { useState } from 'react';
import type { Quiz } from '@/types';
import { useFetch } from '@/lib/hooks/useFetch';
import { quizApi } from '@/lib/api/client';
import Icon from '@/components/ui/Icon';
import { ProgressBar, Modal, Field, ConfirmDialog, Empty, Spinner, Toast, Badge } from '@/components/ui';

const QuizzesPage: React.FC = () => {
  const [modal, setModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [form, setForm] = useState({ title: '', courseId: '', passingScore: '70', timeLimit: '30', maxAttempts: '3' });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const { data, loading, refetch } = useFetch<Quiz[]>(() => quizApi.list());
  const quizzes = data ?? [];

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type }); setTimeout(() => setToast(null), 3000);
  };

  const handleCreate = async () => {
    setSaving(true);
    try {
      await quizApi.create({ ...form, passingScore: parseInt(form.passingScore), timeLimit: parseInt(form.timeLimit), maxAttempts: parseInt(form.maxAttempts) });
      showToast('Quiz created');
      setModal(false);
      refetch();
    } catch { showToast('Failed', 'error'); }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await quizApi.delete(deleteTarget);
    setDeleteTarget(null);
    showToast('Quiz deleted');
    refetch();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-20">
        <div style={{ color: 'var(--text-3)', fontSize: 13 }}>{quizzes.length} quizzes total</div>
        <button className="btn btn-primary" onClick={() => setModal(true)}>
          <Icon name="plus" size={15} /> New Quiz
        </button>
      </div>

      <div className="card">
        {loading ? <Spinner /> : quizzes.length === 0 ? <Empty icon="📝" message="No quizzes found" /> : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Quiz Name</th><th>Course</th><th>Attempts</th>
                  <th>Avg Score</th><th>Pass Rate</th><th>Time Limit</th><th>Max Attempts</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {quizzes.map(q => (
                  <tr key={q.id}>
                    <td style={{ fontWeight: 600 }}>{q.title}</td>
                    <td style={{ color: 'var(--text-3)', fontSize: 13 }}>{q.course}</td>
                    <td style={{ textAlign: 'center' }}>{q.attempts}</td>
                    <td>
                      <span style={{ color: q.avgScore >= 80 ? 'var(--success)' : q.avgScore >= 60 ? 'var(--warning)' : 'var(--danger)', fontWeight: 600 }}>
                        {q.avgScore}%
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-8" style={{ minWidth: 120 }}>
                        <ProgressBar value={q.passRate} variant={q.passRate >= 80 ? 'success' : 'default'} />
                        <span style={{ fontSize: 12, color: 'var(--text-3)', minWidth: 32 }}>{q.passRate}%</span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-3)', fontSize: 13 }}>{q.timeLimit ? `${q.timeLimit} min` : '—'}</td>
                    <td style={{ textAlign: 'center' }}>{q.maxAttempts ?? '∞'}</td>
                    <td>
                      <div className="flex gap-6">
                        <button className="icon-btn" title="View Results"><Icon name="eye" size={15} /></button>
                        <button className="icon-btn" title="Edit"><Icon name="edit" size={15} /></button>
                        <button className="icon-btn" style={{ color: 'var(--danger)' }} onClick={() => setDeleteTarget(q.id)}>
                          <Icon name="trash" size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modal} title="Create New Quiz" onClose={() => setModal(false)}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleCreate} disabled={saving}>
              {saving ? 'Creating…' : 'Create Quiz'}
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Field label="Quiz Title" required>
            <input className="form-input" placeholder="e.g. React Hooks Assessment"
              value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
          </Field>
          <div className="form-row">
            <Field label="Passing Score (%)">
              <input className="form-input" type="number" min={1} max={100}
                value={form.passingScore} onChange={e => setForm(p => ({ ...p, passingScore: e.target.value }))} />
            </Field>
            <Field label="Time Limit (min)">
              <input className="form-input" type="number" min={1}
                value={form.timeLimit} onChange={e => setForm(p => ({ ...p, timeLimit: e.target.value }))} />
            </Field>
          </div>
          <Field label="Max Attempts">
            <input className="form-input" type="number" min={1}
              value={form.maxAttempts} onChange={e => setForm(p => ({ ...p, maxAttempts: e.target.value }))} />
          </Field>
        </div>
      </Modal>

      <ConfirmDialog open={deleteTarget !== null} title="Delete Quiz"
        message="This quiz and all its attempt history will be permanently deleted."
        onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} confirmLabel="Delete Quiz" />

      {toast && <Toast message={toast.msg} type={toast.type} />}
    </div>
  );
};

export default QuizzesPage;
