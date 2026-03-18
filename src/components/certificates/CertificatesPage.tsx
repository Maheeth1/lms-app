// src/components/certificates/CertificatesPage.tsx
'use client';
import React, { useState } from 'react';
import type { Certificate } from '@/types';
import { useFetch } from '@/lib/hooks/useFetch';
import { certificateApi } from '@/lib/api/client';
import Icon from '@/components/ui/Icon';
import { Avatar, Empty, Spinner, ConfirmDialog, Toast, Modal, Field } from '@/components/ui';

const CertificatesPage: React.FC = () => {
  const [revokeTarget, setRevokeTarget] = useState<string | null>(null);
  const [issueModal, setIssueModal] = useState(false);
  const [form, setForm] = useState({ employeeId: '', courseId: '' });
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const { data, loading, refetch } = useFetch<Certificate[]>(() => certificateApi.list());
  const certs = data ?? [];

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type }); setTimeout(() => setToast(null), 3000);
  };

  const handleRevoke = async () => {
    if (!revokeTarget) return;
    await certificateApi.revoke(revokeTarget);
    setRevokeTarget(null);
    showToast('Certificate revoked');
    refetch();
  };

  const handleIssue = async () => {
    await certificateApi.issue(form.employeeId, form.courseId);
    setIssueModal(false);
    showToast('Certificate issued successfully');
    refetch();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-20">
        <div style={{ color: 'var(--text-3)', fontSize: 13 }}>{certs.length} certificates issued</div>
        <button className="btn btn-primary" onClick={() => setIssueModal(true)}>
          <Icon name="plus" size={15} /> Issue Certificate
        </button>
      </div>

      {loading ? <Spinner /> : certs.length === 0 ? (
        <Empty icon="🎓" message="No certificates issued yet" />
      ) : (
        <div className="course-grid">
          {certs.map(cert => (
            <div key={cert.id} style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
              padding: 20,
              position: 'relative',
              overflow: 'hidden',
            }}>
              {/* Decorative gradient */}
              <div style={{
                position: 'absolute', top: 0, right: 0, width: 120, height: 120,
                background: 'radial-gradient(circle, rgba(245,158,11,0.08) 0%, transparent 70%)',
                pointerEvents: 'none',
              }} />

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--warning), #d97706)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Icon name="certificate" size={20} color="#fff" />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{cert.employeeName}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)' }}>Score: {cert.score}%</div>
                </div>
              </div>

              <div style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 700, marginBottom: 6 }}>
                {cert.courseName}
              </div>

              <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 14 }}>
                Issued: {cert.issuedAt}
              </div>

              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                paddingTop: 12, borderTop: '1px solid var(--border)',
              }}>
                <div style={{ fontSize: 11, color: 'var(--text-3)', fontFamily: 'monospace' }}>
                  #{cert.verifyToken.slice(-8).toUpperCase()}
                </div>
                <div className="flex gap-6">
                  <button className="btn btn-secondary btn-xs">
                    <Icon name="download" size={12} /> Download
                  </button>
                  <button className="btn btn-danger btn-xs" onClick={() => setRevokeTarget(cert.id)}>
                    Revoke
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={issueModal} title="Issue Certificate" onClose={() => setIssueModal(false)}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setIssueModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleIssue}>Issue Certificate</button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Field label="Employee ID">
            <input className="form-input" placeholder="e.g. e1"
              value={form.employeeId} onChange={e => setForm(p => ({ ...p, employeeId: e.target.value }))} />
          </Field>
          <Field label="Course ID">
            <input className="form-input" placeholder="e.g. c1"
              value={form.courseId} onChange={e => setForm(p => ({ ...p, courseId: e.target.value }))} />
          </Field>
        </div>
      </Modal>

      <ConfirmDialog open={revokeTarget !== null} title="Revoke Certificate"
        message="This will permanently revoke the certificate. The employee will no longer be able to share or verify it."
        onConfirm={handleRevoke} onCancel={() => setRevokeTarget(null)} confirmLabel="Revoke Certificate" />

      {toast && <Toast message={toast.msg} type={toast.type} />}
    </div>
  );
};

export default CertificatesPage;
