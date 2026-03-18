// src/components/employees/EmployeesPage.tsx
'use client';
import React, { useState, useCallback } from 'react';
import type { Employee } from '@/types';
import { useFetch } from '@/lib/hooks/useFetch';
import { employeeApi } from '@/lib/api/client';
import Icon from '@/components/ui/Icon';
import { Avatar, Badge, ProgressBar, Modal, Field, ConfirmDialog, Empty, Spinner, Toast } from '@/components/ui';

const DEPARTMENTS = ['Engineering', 'Sales', 'HR', 'Marketing', 'Finance', 'Operations', 'Product'];

const emptyForm = { name: '', email: '', department: '' };

const EmployeesPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modal, setModal] = useState<'create' | 'edit' | null>(null);
  const [editTarget, setEditTarget] = useState<Employee | null>(null);
  const [form, setForm] = useState<typeof emptyForm>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const { data, loading, refetch } = useFetch<Employee[]>(
    useCallback(() => employeeApi.list({ search, status: statusFilter }), [search, statusFilter])
  );

  const openCreate = () => { setForm(emptyForm); setModal('create'); };
  const openEdit = (emp: Employee) => {
    setEditTarget(emp);
    setForm({ name: emp.name, email: emp.email, department: emp.department });
    setModal('edit');
  };

  const handleSave = async () => {
    if (!form.name || !form.email) return;
    setSaving(true);
    try {
      if (modal === 'create') {
        await employeeApi.create(form);
        showToast('Employee created successfully');
      } else if (modal === 'edit' && editTarget) {
        await employeeApi.update(editTarget.id, form);
        showToast('Employee updated successfully');
      }
      setModal(null);
      refetch();
    } catch {
      showToast('Something went wrong', 'error');
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await employeeApi.delete(deleteTarget);
    setDeleteTarget(null);
    showToast('Employee removed');
    refetch();
  };

  const handleToggleStatus = async (emp: Employee) => {
    const next = emp.status === 'active' ? 'inactive' : 'active';
    await employeeApi.toggleStatus(emp.id, next);
    showToast(`Employee ${next === 'active' ? 'activated' : 'deactivated'}`);
    refetch();
  };

  const employees = data ?? [];

  return (
    <div>
      {/* Toolbar */}
      <div className="flex items-center gap-12 mb-20">
        <div className="search-box" style={{ flex: 1, maxWidth: 320 }}>
          <Icon name="search" size={16} />
          <input placeholder="Search by name, email, dept…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-input" style={{ width: 160 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <div className="ml-auto flex gap-8">
          <button className="btn btn-secondary" onClick={() => refetch()}>
            <Icon name="refresh" size={15} /> Refresh
          </button>
          <button className="btn btn-primary" onClick={openCreate}>
            <Icon name="plus" size={15} /> Add Employee
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        {loading ? (
          <Spinner />
        ) : employees.length === 0 ? (
          <Empty icon="👥" message="No employees found" />
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>Enrolled</th>
                  <th>Completed</th>
                  <th style={{ minWidth: 140 }}>Progress</th>
                  <th>Points</th>
                  <th>Last Active</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map(emp => (
                  <tr key={emp.id}>
                    <td>
                      <div className="flex items-center gap-10">
                        <Avatar name={emp.name} size="sm" />
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 13.5 }}>{emp.name}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{emp.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-2)', fontSize: 13 }}>{emp.department}</td>
                    <td><Badge label={emp.status} variant={emp.status} /></td>
                    <td style={{ textAlign: 'center' }}>{emp.enrolled}</td>
                    <td style={{ textAlign: 'center' }}>{emp.completed}</td>
                    <td>
                      <div className="flex items-center gap-8">
                        <div style={{ flex: 1 }}><ProgressBar value={emp.progress} variant={emp.progress === 100 ? 'success' : emp.progress < 30 ? 'warning' : 'default'} /></div>
                        <span style={{ fontSize: 12, color: 'var(--text-3)', minWidth: 32 }}>{emp.progress}%</span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--accent)', fontWeight: 600, fontSize: 13 }}>
                      {(emp.points ?? 0).toLocaleString()}
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--text-3)' }}>{emp.lastActive ?? '—'}</td>
                    <td>
                      <div className="flex gap-6">
                        <button className="icon-btn" title="Edit" onClick={() => openEdit(emp)}>
                          <Icon name="edit" size={15} />
                        </button>
                        <button
                          className="icon-btn"
                          title={emp.status === 'active' ? 'Deactivate' : 'Activate'}
                          onClick={() => handleToggleStatus(emp)}
                          style={{ color: emp.status === 'active' ? 'var(--warning)' : 'var(--success)' }}
                        >
                          <Icon name={emp.status === 'active' ? 'x' : 'check'} size={15} />
                        </button>
                        <button className="icon-btn" title="Delete" onClick={() => setDeleteTarget(emp.id)}
                          style={{ color: 'var(--danger)' }}>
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

      {/* Summary */}
      {employees.length > 0 && (
        <div style={{ marginTop: 12, fontSize: 12, color: 'var(--text-3)' }}>
          Showing {employees.length} employee{employees.length !== 1 ? 's' : ''}
          {' · '}{employees.filter(e => e.status === 'active').length} active
          {' · '}{employees.filter(e => e.status === 'inactive').length} inactive
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        open={modal !== null}
        title={modal === 'create' ? 'Add New Employee' : 'Edit Employee'}
        onClose={() => setModal(null)}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving || !form.name || !form.email}>
              {saving ? 'Saving…' : modal === 'create' ? 'Create Employee' : 'Save Changes'}
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Field label="Full Name" required>
            <input className="form-input" placeholder="e.g. Priya Mehta"
              value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
          </Field>
          <Field label="Email Address" required>
            <input className="form-input" type="email" placeholder="priya@company.com"
              value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
          </Field>
          <Field label="Department">
            <select className="form-input" value={form.department}
              onChange={e => setForm(p => ({ ...p, department: e.target.value }))}>
              <option value="">Select department</option>
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </Field>
        </div>
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={deleteTarget !== null}
        title="Remove Employee"
        message="Are you sure you want to remove this employee? All their enrollment and progress data will be preserved but they will lose access."
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        confirmLabel="Remove Employee"
        variant="danger"
      />

      {toast && <Toast message={toast.msg} type={toast.type} />}
    </div>
  );
};

export default EmployeesPage;
