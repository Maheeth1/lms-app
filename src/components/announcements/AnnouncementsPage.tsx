// src/components/announcements/AnnouncementsPage.tsx
'use client';
import React, { useState } from 'react';
import type { Announcement } from '@/types';
import { useFetch } from '@/lib/hooks/useFetch';
import { announcementApi } from '@/lib/api/client';
import Icon from '@/components/ui/Icon';
import { Badge, Modal, Field, ConfirmDialog, Empty, Spinner, Toast } from '@/components/ui';

const TARGETS = ['All Employees', 'Engineering', 'Sales', 'HR', 'Marketing', 'Finance', 'Operations'];

const AnnouncementsPage: React.FC = () => {
  const [modal, setModal] = useState<'create' | 'edit' | null>(null);
  const [editTarget, setEditTarget] = useState<Announcement | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [form, setForm] = useState({ title: '', content: '', priority: 'normal', targets: 'All Employees' });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const { data, loading, refetch } = useFetch<Announcement[]>(() => announcementApi.list());
  const announcements = data ?? [];

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type }); setTimeout(() => setToast(null), 3000);
  };

  const openCreate = () => {
    setForm({ title: '', content: '', priority: 'normal', targets: 'All Employees' });
    setModal('create');
  };

  const openEdit = (ann: Announcement) => {
    setEditTarget(ann);
    setForm({ title: ann.title, content: ann.content, priority: ann.priority, targets: ann.targets });
    setModal('edit');
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (modal === 'create') {
        await announcementApi.create(form as Partial<Announcement>);
        showToast('Announcement published');
      } else if (modal === 'edit' && editTarget) {
        await announcementApi.update(editTarget.id, form as Partial<Announcement>);
        showToast('Announcement updated');
      }
      setModal(null);
      refetch();
    } catch { showToast('Failed to save', 'error'); }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await announcementApi.delete(deleteTarget);
    setDeleteTarget(null);
    showToast('Announcement deleted');
    refetch();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-20">
        <div style={{ color: 'var(--text-3)', fontSize: 13 }}>{announcements.length} announcements</div>
        <button className="btn btn-primary" onClick={openCreate}>
          <Icon name="plus" size={15} /> New Announcement
        </button>
      </div>

      {loading ? <Spinner /> : announcements.length === 0 ? (
        <Empty icon="📢" message="No announcements yet" />
      ) : (
        announcements.map(ann => (
          <div key={ann.id} className="ann-card">
            <div className="flex items-start justify-between mb-8">
              <div style={{ flex: 1 }}>
                <div className="flex items-center gap-10 mb-4">
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15 }}>{ann.title}</span>
                  <Badge label={ann.priority} variant={ann.priority} />
                </div>
                <p style={{ fontSize: 13.5, color: 'var(--text-2)', lineHeight: 1.6 }}>{ann.content}</p>
              </div>
            </div>
            <div className="flex items-center gap-16 mt-10">
              <span style={{ fontSize: 12, color: 'var(--text-3)' }}>
                <Icon name="clock" size={12} /> {ann.date}
              </span>
              <span style={{ fontSize: 12, color: 'var(--text-3)' }}>
                <Icon name="users" size={12} /> {ann.targets}
              </span>
              <span style={{ fontSize: 12, color: 'var(--text-3)' }}>By {ann.author}</span>
              <div className="ml-auto flex gap-8">
                <button className="icon-btn btn-sm" onClick={() => openEdit(ann)}>
                  <Icon name="edit" size={14} />
                </button>
                <button className="icon-btn btn-sm" style={{ color: 'var(--danger)' }} onClick={() => setDeleteTarget(ann.id)}>
                  <Icon name="trash" size={14} />
                </button>
              </div>
            </div>
          </div>
        ))
      )}

      <Modal
        open={modal !== null}
        title={modal === 'create' ? 'Create Announcement' : 'Edit Announcement'}
        onClose={() => setModal(null)}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving || !form.title}>
              {saving ? 'Saving…' : 'Publish'}
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Field label="Title" required>
            <input className="form-input" placeholder="Announcement title"
              value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
          </Field>
          <Field label="Content">
            <textarea className="form-input" rows={4} placeholder="Write your announcement…"
              value={form.content} onChange={e => setForm(p => ({ ...p, content: e.target.value }))} />
          </Field>
          <div className="form-row">
            <Field label="Priority">
              <select className="form-input" value={form.priority}
                onChange={e => setForm(p => ({ ...p, priority: e.target.value }))}>
                <option value="normal">Normal</option>
                <option value="high">High</option>
              </select>
            </Field>
            <Field label="Target Audience">
              <select className="form-input" value={form.targets}
                onChange={e => setForm(p => ({ ...p, targets: e.target.value }))}>
                {TARGETS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>
          </div>
        </div>
      </Modal>

      <ConfirmDialog open={deleteTarget !== null} title="Delete Announcement"
        message="This announcement will be permanently removed."
        onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} confirmLabel="Delete" />

      {toast && <Toast message={toast.msg} type={toast.type} />}
    </div>
  );
};

export default AnnouncementsPage;
