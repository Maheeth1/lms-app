// src/components/enrollments/EnrollmentsPage.tsx
'use client';
import React, { useState } from 'react';
import type { Enrollment } from '@/types';
import { useFetch } from '@/lib/hooks/useFetch';
import { enrollmentApi } from '@/lib/api/client';
import Icon from '@/components/ui/Icon';
import { Badge, ProgressBar, Modal, Field, ConfirmDialog, Empty, Spinner, Toast } from '@/components/ui';

const EnrollmentsPage: React.FC = () => {
  const [modal, setModal] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<string | null>(null);
  const [form, setForm] = useState({ employeeId: '', courseId: '', deadline: '' });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const { data, loading, refetch } = useFetch<Enrollment[]>(() => enrollmentApi.list());
  const enrollments = data ?? [];

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type }); setTimeout(() => setToast(null), 3000);
  };

  const handleEnroll = async () => {
    setSaving(true);
    try {
      await enrollmentApi.enroll(form.employeeId, form.courseId, form.deadline);
      showToast('Employee enrolled successfully');
      setModal(false);
      refetch();
    } catch { showToast('Failed to enroll', 'error'); }
    setSaving(false);
  };

  const handleRemove = async () => {
    if (!removeTarget) return;
    await enrollmentApi.remove(removeTarget);
    setRemoveTarget(null);
    showToast('Enrollment removed');
    refetch();
  };

  return (
    <div>
      <div className="flex items-center gap-12 mb-20">
        <div style={{ color: 'var(--text-3)', fontSize: 13 }}>{enrollments.length} enrollments</div>
        <div className="ml-auto flex gap-8">
          <button className="btn btn-secondary" onClick={() => showToast('Bulk enroll coming soon', 'info' as any)}>
            <Icon name="upload" size={15} /> Bulk Enroll CSV
          </button>
          <button className="btn btn-primary" onClick={() => setModal(true)}>
            <Icon name="plus" size={15} /> Enroll Employee
          </button>
        </div>
      </div>

      <div className="card">
        {loading ? <Spinner /> : enrollments.length === 0 ? (
          <Empty icon="📋" message="No enrollments found" />
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Employee</th><th>Course</th><th>Status</th>
                  <th style={{ minWidth: 140 }}>Progress</th>
                  <th>Enrolled On</th><th>Deadline</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {enrollments.map(enr => (
                  <tr key={enr.id}>
                    <td style={{ fontWeight: 600 }}>{enr.employeeName}</td>
                    <td style={{ color: 'var(--text-2)', fontSize: 13 }}>{enr.courseName}</td>
                    <td><Badge label={enr.status} variant={enr.status} /></td>
                    <td>
                      <div className="flex items-center gap-8">
                        <div style={{ flex: 1 }}>
                          <ProgressBar
                            value={enr.progress}
                            variant={enr.status === 'completed' ? 'success' : enr.status === 'overdue' ? 'warning' : 'default'}
                          />
                        </div>
                        <span style={{ fontSize: 12, color: 'var(--text-3)', minWidth: 32 }}>{enr.progress}%</span>
                      </div>
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--text-3)' }}>{enr.enrolledAt}</td>
                    <td style={{ fontSize: 12, color: enr.status === 'overdue' ? 'var(--danger)' : 'var(--text-3)' }}>
                      {enr.deadline ?? enr.completedAt ?? '—'}
                    </td>
                    <td>
                      <div className="flex gap-6">
                        <button className="icon-btn" title="Extend deadline">
                          <Icon name="clock" size={15} />
                        </button>
                        <button className="icon-btn" title="Remove enrollment" style={{ color: 'var(--danger)' }}
                          onClick={() => setRemoveTarget(enr.id)}>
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

      <Modal open={modal} title="Enroll Employee" onClose={() => setModal(false)}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleEnroll} disabled={saving}>
              {saving ? 'Enrolling…' : 'Enroll Employee'}
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Field label="Employee ID" required>
            <input className="form-input" placeholder="e.g. e1"
              value={form.employeeId} onChange={e => setForm(p => ({ ...p, employeeId: e.target.value }))} />
          </Field>
          <Field label="Course ID" required>
            <input className="form-input" placeholder="e.g. c1"
              value={form.courseId} onChange={e => setForm(p => ({ ...p, courseId: e.target.value }))} />
          </Field>
          <Field label="Deadline (optional)">
            <input className="form-input" type="date"
              value={form.deadline} onChange={e => setForm(p => ({ ...p, deadline: e.target.value }))} />
          </Field>
        </div>
      </Modal>

      <ConfirmDialog open={removeTarget !== null} title="Remove Enrollment"
        message="This will remove the employee from this course. Their progress data will be deleted."
        onConfirm={handleRemove} onCancel={() => setRemoveTarget(null)} confirmLabel="Remove Enrollment" />

      {toast && <Toast message={toast.msg} type={toast.type} />}
    </div>
  );
};

export default EnrollmentsPage;
