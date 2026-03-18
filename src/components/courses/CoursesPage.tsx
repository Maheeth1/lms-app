// src/components/courses/CoursesPage.tsx
'use client';
import React, { useState, useCallback } from 'react';
import type { Course } from '@/types';
import { useFetch } from '@/lib/hooks/useFetch';
import { courseApi } from '@/lib/api/client';
import Icon from '@/components/ui/Icon';
import { Badge, ProgressBar, Modal, Field, ConfirmDialog, Empty, Spinner, Toast } from '@/components/ui';

const CATEGORIES = ['Tech', 'Soft Skills', 'Compliance', 'Sales', 'Leadership', 'Finance', 'Operations'];

const CoursesPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [modal, setModal] = useState<'create' | 'view' | null>(null);
  const [selected, setSelected] = useState<Course | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [form, setForm] = useState({ title: '', category: '', duration: '', description: '', passingScore: '70' });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const { data, loading, refetch } = useFetch<Course[]>(
    useCallback(() => courseApi.list({ search, status: statusFilter }), [search, statusFilter])
  );

  const courses = data ?? [];

  const handleCreate = async () => {
    if (!form.title || !form.category) return;
    setSaving(true);
    try {
      await courseApi.create({ ...form, passingScore: parseInt(form.passingScore) });
      showToast('Course created in draft');
      setModal(null);
      setForm({ title: '', category: '', duration: '', description: '', passingScore: '70' });
      refetch();
    } catch { showToast('Failed to create course', 'error'); }
    setSaving(false);
  };

  const handlePublish = async (id: string) => {
    await courseApi.publish(id);
    showToast('Course published');
    refetch();
  };

  const handleUnpublish = async (id: string) => {
    await courseApi.unpublish(id);
    showToast('Course moved to draft');
    refetch();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await courseApi.delete(deleteTarget);
    setDeleteTarget(null);
    showToast('Course archived');
    refetch();
  };

  const completionPct = (c: Course) =>
    c.enrolled > 0 ? Math.round((c.completed / c.enrolled) * 100) : 0;

  const getCategoryBadge = (cat: string) => {
    const map: Record<string, string> = {
      Tech: 'tech', 'Soft Skills': 'soft', Compliance: 'compliance', Sales: 'sales',
    };
    return map[cat] || 'normal';
  };

  return (
    <div>
      {/* Toolbar */}
      <div className="flex items-center gap-12 mb-20">
        <div className="search-box" style={{ flex: 1, maxWidth: 320 }}>
          <Icon name="search" size={16} />
          <input placeholder="Search courses…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-input" style={{ width: 160 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
        <div className="ml-auto flex gap-8">
          <div style={{ display: 'flex', background: 'var(--surface-2)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', overflow: 'hidden' }}>
            <button className={`icon-btn ${view === 'grid' ? 'active' : ''}`} onClick={() => setView('grid')}
              style={{ borderRadius: 0, color: view === 'grid' ? 'var(--accent)' : undefined }}>
              <Icon name="modules" size={16} />
            </button>
            <button className={`icon-btn ${view === 'list' ? 'active' : ''}`} onClick={() => setView('list')}
              style={{ borderRadius: 0, color: view === 'list' ? 'var(--accent)' : undefined }}>
              <Icon name="report" size={16} />
            </button>
          </div>
          <button className="btn btn-primary" onClick={() => setModal('create')}>
            <Icon name="plus" size={15} /> New Course
          </button>
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : courses.length === 0 ? (
        <Empty icon="📚" message="No courses found" />
      ) : view === 'grid' ? (
        <div className="course-grid">
          {courses.map(c => (
            <div key={c.id} className="course-card" onClick={() => { setSelected(c); setModal('view'); }}>
              <div className="flex items-center justify-between">
                <Badge label={c.category} variant={getCategoryBadge(c.category)} />
                <Badge label={c.status} variant={c.status} />
              </div>
              <div className="course-title">{c.title}</div>
              {c.description && (
                <div style={{ fontSize: 12.5, color: 'var(--text-3)', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {c.description}
                </div>
              )}
              <div className="course-meta">
                <span><Icon name="modules" size={13} /> {c.modules} modules</span>
                <span><Icon name="book" size={13} /> {c.lessons} lessons</span>
                <span><Icon name="clock" size={13} /> {c.duration}</span>
              </div>
              {c.status === 'published' && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span style={{ fontSize: 12, color: 'var(--text-3)' }}>Completion</span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)' }}>{completionPct(c)}%</span>
                  </div>
                  <ProgressBar value={completionPct(c)} variant={completionPct(c) >= 80 ? 'success' : 'default'} />
                  <div className="flex items-center justify-between mt-8">
                    <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{c.enrolled} enrolled · {c.completed} done</span>
                    <span style={{ fontSize: 12, color: 'var(--accent)' }}>Avg: {c.avgScore}%</span>
                  </div>
                </div>
              )}
              <div className="flex gap-8" onClick={e => e.stopPropagation()}>
                {c.status === 'draft' ? (
                  <button className="btn btn-success btn-sm" onClick={() => handlePublish(c.id)}>
                    <Icon name="check" size={13} /> Publish
                  </button>
                ) : (
                  <button className="btn btn-secondary btn-sm" onClick={() => handleUnpublish(c.id)}>
                    Unpublish
                  </button>
                )}
                <button className="icon-btn btn-sm" title="Edit" onClick={() => { setSelected(c); setModal('view'); }}>
                  <Icon name="eye" size={15} />
                </button>
                <button className="icon-btn btn-sm" title="Delete" style={{ color: 'var(--danger)' }}
                  onClick={() => setDeleteTarget(c.id)}>
                  <Icon name="trash" size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card">
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Course Title</th><th>Category</th><th>Status</th>
                  <th>Enrolled</th><th>Completion</th><th>Avg Score</th><th>Duration</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {courses.map(c => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 600, maxWidth: 240 }}>
                      <div className="truncate">{c.title}</div>
                    </td>
                    <td><Badge label={c.category} variant={getCategoryBadge(c.category)} /></td>
                    <td><Badge label={c.status} variant={c.status} /></td>
                    <td style={{ textAlign: 'center' }}>{c.enrolled}</td>
                    <td>
                      <div className="flex items-center gap-8" style={{ minWidth: 120 }}>
                        <ProgressBar value={completionPct(c)} />
                        <span style={{ fontSize: 12, color: 'var(--text-3)', width: 32 }}>{completionPct(c)}%</span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--accent)', fontWeight: 600 }}>
                      {c.avgScore > 0 ? `${c.avgScore}%` : '—'}
                    </td>
                    <td style={{ color: 'var(--text-3)', fontSize: 13 }}>{c.duration}</td>
                    <td>
                      <div className="flex gap-6">
                        {c.status === 'draft'
                          ? <button className="btn btn-success btn-xs" onClick={() => handlePublish(c.id)}>Publish</button>
                          : <button className="btn btn-secondary btn-xs" onClick={() => handleUnpublish(c.id)}>Unpublish</button>}
                        <button className="icon-btn" onClick={() => setDeleteTarget(c.id)} style={{ color: 'var(--danger)' }}>
                          <Icon name="trash" size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Modal */}
      <Modal open={modal === 'create'} title="Create New Course" onClose={() => setModal(null)}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleCreate} disabled={saving || !form.title}>
              {saving ? 'Creating…' : 'Create Course'}
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Field label="Course Title" required>
            <input className="form-input" placeholder="e.g. Advanced Excel for Finance"
              value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
          </Field>
          <div className="form-row">
            <Field label="Category" required>
              <select className="form-input" value={form.category}
                onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
                <option value="">Select…</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Duration">
              <input className="form-input" placeholder="e.g. 3h 30m"
                value={form.duration} onChange={e => setForm(p => ({ ...p, duration: e.target.value }))} />
            </Field>
          </div>
          <Field label="Description">
            <textarea className="form-input" rows={3} placeholder="Brief course description…"
              value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
          </Field>
          <Field label="Passing Score (%)">
            <input className="form-input" type="number" min={1} max={100}
              value={form.passingScore} onChange={e => setForm(p => ({ ...p, passingScore: e.target.value }))} />
          </Field>
        </div>
      </Modal>

      {/* View Modal */}
      {selected && (
        <Modal open={modal === 'view'} title={selected.title} onClose={() => setModal(null)} width={560}
          footer={<button className="btn btn-secondary" onClick={() => setModal(null)}>Close</button>}
        >
          <div className="flex gap-8 mb-16">
            <Badge label={selected.category} variant={getCategoryBadge(selected.category)} />
            <Badge label={selected.status} variant={selected.status} />
          </div>
          {selected.description && (
            <p style={{ fontSize: 13.5, color: 'var(--text-2)', lineHeight: 1.7, marginBottom: 20 }}>
              {selected.description}
            </p>
          )}
          <div className="grid-3" style={{ marginBottom: 20 }}>
            {[
              { label: 'Modules', val: selected.modules },
              { label: 'Lessons', val: selected.lessons },
              { label: 'Duration', val: selected.duration },
              { label: 'Enrolled', val: selected.enrolled },
              { label: 'Completed', val: selected.completed },
              { label: 'Passing Score', val: `${selected.passingScore}%` },
            ].map(i => (
              <div key={i.label} style={{ background: 'var(--surface-2)', borderRadius: 'var(--radius)', padding: '12px 14px' }}>
                <div style={{ fontSize: 11, color: 'var(--text-3)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.7px' }}>{i.label}</div>
                <div style={{ fontSize: 18, fontFamily: 'var(--font-display)', fontWeight: 700 }}>{i.val}</div>
              </div>
            ))}
          </div>
          {selected.status === 'published' && selected.enrolled > 0 && (
            <div>
              <div className="flex items-center justify-between mb-8">
                <span style={{ fontSize: 13, color: 'var(--text-3)' }}>Overall Completion</span>
                <span style={{ fontWeight: 600 }}>{completionPct(selected)}%</span>
              </div>
              <ProgressBar value={completionPct(selected)} />
            </div>
          )}
        </Modal>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Archive Course"
        message="This course will be archived and hidden from employees. Existing completions will be preserved."
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        confirmLabel="Archive"
      />

      {toast && <Toast message={toast.msg} type={toast.type} />}
    </div>
  );
};

export default CoursesPage;
