// src/components/settings/SettingsPage.tsx
'use client';
import React, { useState } from 'react';
import type { User } from '@/types';
import Icon from '@/components/ui/Icon';
import { Field, Tabs, Toast, Avatar } from '@/components/ui';

interface SettingsPageProps { user: User; }

const TABS = [
  { key: 'org',      label: 'Organisation' },
  { key: 'account',  label: 'My Account'   },
  { key: 'notifs',   label: 'Notifications' },
  { key: 'security', label: 'Security'     },
];

const SettingsPage: React.FC<SettingsPageProps> = ({ user }) => {
  const [tab, setTab] = useState('org');
  const [toast, setToast] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [orgForm, setOrgForm] = useState({ name: user.orgName ?? 'TechCorp India', timezone: 'Asia/Kolkata', language: 'en' });
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });
  const [notifPrefs, setNotifPrefs] = useState({
    enrollment: true, completion: true, overdue: true, quizResults: false, announcements: true,
  });

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000); };

  const handleSave = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 600));
    setSaving(false);
    showToast('Settings saved successfully');
  };

  const handleChangePw = async () => {
    if (pwForm.next !== pwForm.confirm) { showToast('Passwords do not match'); return; }
    setSaving(true);
    await new Promise(r => setTimeout(r, 600));
    setSaving(false);
    setPwForm({ current: '', next: '', confirm: '' });
    showToast('Password changed successfully');
  };

  const SectionCard: React.FC<{ title: string; subtitle?: string; children: React.ReactNode }> = ({ title, subtitle, children }) => (
    <div className="card section">
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15 }}>{title}</div>
        {subtitle && <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 3 }}>{subtitle}</div>}
      </div>
      {children}
    </div>
  );

  const Toggle: React.FC<{ checked: boolean; onChange: () => void; label: string; desc?: string }> =
    ({ checked, onChange, label, desc }) => (
      <div className="flex items-center justify-between" style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 500 }}>{label}</div>
          {desc && <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>{desc}</div>}
        </div>
        <div
          onClick={onChange}
          style={{
            width: 44, height: 24, borderRadius: 12, cursor: 'pointer', flexShrink: 0,
            background: checked ? 'var(--accent)' : 'var(--surface-3)',
            position: 'relative', transition: 'background 0.2s',
          }}
        >
          <div style={{
            width: 18, height: 18, borderRadius: '50%', background: '#fff',
            position: 'absolute', top: 3, transition: 'left 0.2s',
            left: checked ? 23 : 3,
            boxShadow: '0 1px 3px rgba(0,0,0,0.4)',
          }} />
        </div>
      </div>
    );

  return (
    <div style={{ maxWidth: 640 }}>
      <Tabs tabs={TABS} active={tab} onChange={setTab} />

      {tab === 'org' && (
        <SectionCard title="Organisation Settings" subtitle="Manage your organisation's basic configuration">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 20 }}>
            <Field label="Organisation Name">
              <input className="form-input" value={orgForm.name}
                onChange={e => setOrgForm(p => ({ ...p, name: e.target.value }))} />
            </Field>
            <div className="form-row">
              <Field label="Timezone">
                <select className="form-input" value={orgForm.timezone}
                  onChange={e => setOrgForm(p => ({ ...p, timezone: e.target.value }))}>
                  <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">America/New York (EST)</option>
                  <option value="Europe/London">Europe/London (GMT)</option>
                </select>
              </Field>
              <Field label="Default Language">
                <select className="form-input" value={orgForm.language}
                  onChange={e => setOrgForm(p => ({ ...p, language: e.target.value }))}>
                  <option value="en">English</option>
                  <option value="hi">Hindi</option>
                  <option value="te">Telugu</option>
                </select>
              </Field>
            </div>
          </div>
          <div className="flex justify-end">
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : 'Save Settings'}
            </button>
          </div>
        </SectionCard>
      )}

      {tab === 'account' && (
        <>
          <SectionCard title="Profile" subtitle="Your personal account information">
            <div className="flex items-center gap-16 mb-20">
              <Avatar name={user.name} size="xl" />
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18 }}>{user.name}</div>
                <div style={{ fontSize: 13, color: 'var(--text-3)', marginTop: 3 }}>{user.email}</div>
                <div style={{ fontSize: 12, color: 'var(--accent)', marginTop: 4, textTransform: 'capitalize' }}>
                  {user.role.replace('_', ' ')}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Field label="Full Name">
                <input className="form-input" defaultValue={user.name} />
              </Field>
              <Field label="Email">
                <input className="form-input" type="email" defaultValue={user.email} />
              </Field>
              {user.department && (
                <Field label="Department">
                  <input className="form-input" defaultValue={user.department} />
                </Field>
              )}
            </div>
            <div className="flex justify-end mt-20">
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving…' : 'Update Profile'}
              </button>
            </div>
          </SectionCard>
        </>
      )}

      {tab === 'notifs' && (
        <SectionCard title="Notification Preferences" subtitle="Control which events trigger email notifications">
          <Toggle checked={notifPrefs.enrollment} label="New Enrollment" desc="When an employee is enrolled in a course"
            onChange={() => setNotifPrefs(p => ({ ...p, enrollment: !p.enrollment }))} />
          <Toggle checked={notifPrefs.completion} label="Course Completion" desc="When an employee completes a course"
            onChange={() => setNotifPrefs(p => ({ ...p, completion: !p.completion }))} />
          <Toggle checked={notifPrefs.overdue} label="Overdue Alerts" desc="Daily digest of overdue enrollments"
            onChange={() => setNotifPrefs(p => ({ ...p, overdue: !p.overdue }))} />
          <Toggle checked={notifPrefs.quizResults} label="Quiz Results" desc="When quiz scores are submitted"
            onChange={() => setNotifPrefs(p => ({ ...p, quizResults: !p.quizResults }))} />
          <Toggle checked={notifPrefs.announcements} label="Announcements" desc="When new announcements are posted"
            onChange={() => setNotifPrefs(p => ({ ...p, announcements: !p.announcements }))} />
          <div className="flex justify-end mt-20">
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : 'Save Preferences'}
            </button>
          </div>
        </SectionCard>
      )}

      {tab === 'security' && (
        <SectionCard title="Change Password" subtitle="Use a strong password of at least 8 characters">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 20 }}>
            <Field label="Current Password">
              <input className="form-input" type="password" value={pwForm.current}
                onChange={e => setPwForm(p => ({ ...p, current: e.target.value }))} />
            </Field>
            <Field label="New Password">
              <input className="form-input" type="password" value={pwForm.next}
                onChange={e => setPwForm(p => ({ ...p, next: e.target.value }))} />
            </Field>
            <Field label="Confirm New Password">
              <input className="form-input" type="password" value={pwForm.confirm}
                onChange={e => setPwForm(p => ({ ...p, confirm: e.target.value }))} />
            </Field>
          </div>
          <div className="flex justify-end">
            <button className="btn btn-primary" onClick={handleChangePw} disabled={saving || !pwForm.current}>
              {saving ? 'Changing…' : 'Change Password'}
            </button>
          </div>
        </SectionCard>
      )}

      {toast && <Toast message={toast} type="success" />}
    </div>
  );
};

export default SettingsPage;
