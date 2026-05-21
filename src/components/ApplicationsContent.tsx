'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  Filter,
  Plus,
  Edit2,
  Trash2,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  X,
  Calendar,
  Briefcase,
  Layers,
  FileText,
} from 'lucide-react';
import { INDUSTRY_LABELS, Industry } from '@/lib/companies';

interface Application {
  id: string;
  companyName: string;
  jobTitle: string | null;
  status: string;
  industry: string;
  notes: string | null;
  appliedAt: string;
  statusUpdatedAt: string;
  manualOverride: boolean;
  reminderDismissed: boolean;
  reminderSnoozedUntil: string | null;
  createdAt: string;
}

interface ApplicationsContentProps {
  initialApplications: Application[];
}

const ITEMS_PER_PAGE = 15;

const getStatusBadgeClass = (status: string) => {
  switch (status) {
    case 'applied':
      return 'badge-applied';
    case 'in_process':
      return 'badge-applied badge-pulse';
    case 'interview':
      return 'badge-interview badge-pulse';
    case 'rejected':
      return 'badge-rejected';
    case 'offer':
      return 'badge-offer';
    case 'ghosted':
      return 'badge-ghosted';
    default:
      return 'badge-neutral';
  }
};

const getStatusLabel = (status: string) => {
  switch (status) {
    case 'applied':
      return 'Applied';
    case 'in_process':
      return 'In Process';
    case 'interview':
      return 'Interview';
    case 'rejected':
      return 'Rejected';
    case 'offer':
      return 'Offer';
    case 'ghosted':
      return 'Ghosted';
    default:
      return status;
  }
};

export default function ApplicationsContent({ initialApplications }: ApplicationsContentProps) {
  const router = useRouter();
  const [applications, setApplications] = useState<Application[]>(initialApplications);
  
  // Search & Filter State
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [industryFilter, setIndustryFilter] = useState('all');
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  
  // Modals State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  
  // Active Record state for operations
  const [currentApp, setCurrentApp] = useState<Partial<Application> | null>(null);
  
  // Form State
  const [formCompany, setFormCompany] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formStatus, setFormStatus] = useState('applied');
  const [formIndustry, setFormIndustry] = useState('');
  const [formAppliedAt, setFormAppliedAt] = useState('');
  const [formNotes, setFormNotes] = useState('');
  
  // API loading indicators
  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Normalizes date input
  const getTodayISOString = () => {
    return new Date().toISOString().split('T')[0];
  };

  // Open Add Modal
  const handleOpenAdd = () => {
    setFormCompany('');
    setFormTitle('Software Engineer');
    setFormStatus('applied');
    setFormIndustry('');
    setFormAppliedAt(getTodayISOString());
    setFormNotes('');
    setFormError(null);
    setIsAddModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (app: Application) => {
    setCurrentApp(app);
    setFormCompany(app.companyName);
    setFormTitle(app.jobTitle || '');
    setFormStatus(app.status);
    setFormIndustry(app.industry);
    setFormAppliedAt(app.appliedAt.split('T')[0]);
    setFormNotes(app.notes || '');
    setFormError(null);
    setIsEditModalOpen(true);
  };

  // Open Delete Modal
  const handleOpenDelete = (app: Application) => {
    setCurrentApp(app);
    setIsDeleteModalOpen(true);
  };

  // Submit Add form
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCompany.trim()) {
      setFormError('Company name is required');
      return;
    }

    setIsLoading(true);
    setFormError(null);

    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName: formCompany,
          jobTitle: formTitle,
          status: formStatus,
          appliedAt: formAppliedAt,
          notes: formNotes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create application');
      }

      setApplications([data, ...applications]);
      setIsAddModalOpen(false);
      router.refresh();
    } catch (err: any) {
      console.error(err);
      setFormError(err.message || 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  // Submit Edit form
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentApp?.id) return;
    if (!formCompany.trim()) {
      setFormError('Company name is required');
      return;
    }

    setIsLoading(true);
    setFormError(null);

    try {
      const res = await fetch('/api/applications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: currentApp.id,
          companyName: formCompany,
          jobTitle: formTitle,
          status: formStatus,
          appliedAt: formAppliedAt,
          notes: formNotes,
          industry: formIndustry || undefined, // Allow updating industry override
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update application');
      }

      setApplications(applications.map((app) => (app.id === data.id ? data : app)));
      setIsEditModalOpen(false);
      router.refresh();
    } catch (err: any) {
      console.error(err);
      setFormError(err.message || 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  // Delete Action
  const handleDeleteConfirm = async () => {
    if (!currentApp?.id) return;

    setIsLoading(true);

    try {
      const res = await fetch(`/api/applications?id=${currentApp.id}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to delete application');
      }

      setApplications(applications.filter((app) => app.id !== currentApp.id));
      setIsDeleteModalOpen(false);
      router.refresh();
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Failed to delete application');
    } finally {
      setIsLoading(false);
    }
  };

  // Filter & Search Logic
  const filteredApplications = applications.filter((app) => {
    const matchesSearch =
      app.companyName.toLowerCase().includes(search.toLowerCase()) ||
      (app.jobTitle && app.jobTitle.toLowerCase().includes(search.toLowerCase())) ||
      (app.notes && app.notes.toLowerCase().includes(search.toLowerCase()));

    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    const matchesIndustry = industryFilter === 'all' || app.industry === industryFilter;

    return matchesSearch && matchesStatus && matchesIndustry;
  });

  // Pagination Logic
  const totalItems = filteredApplications.length;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE) || 1;
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedApps = filteredApplications.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Reset pagination on filter change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };

  const handleStatusFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(e.target.value);
    setCurrentPage(1);
  };

  const handleIndustryFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setIndustryFilter(e.target.value);
    setCurrentPage(1);
  };

  return (
    <div className="container py-8">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-primary">Applications</h1>
          <p className="text-sm text-secondary mt-1">
            Manage your jobs pipeline. Add applications manually or let Gmail sync do it.
          </p>
        </div>
        <button onClick={handleOpenAdd} className="btn btn-primary btn-sm flex items-center gap-1.5">
          <Plus size={16} />
          Add Application
        </button>
      </div>

      {/* Search & Filter Panel */}
      <div className="card glass-strong p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search bar */}
          <div className="relative md:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
            <input
              type="text"
              placeholder="Search by company, title, or notes..."
              value={search}
              onChange={handleSearchChange}
              className="input"
              style={{ paddingLeft: '38px' }}
            />
          </div>

          {/* Status filter */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={handleStatusFilterChange}
              className="input"
              style={{ appearance: 'none', WebkitAppearance: 'none' }}
            >
              <option value="all">All Statuses</option>
              <option value="applied">Applied</option>
              <option value="in_process">In Process</option>
              <option value="interview">Interview</option>
              <option value="rejected">Rejected</option>
              <option value="offer">Offer</option>
              <option value="ghosted">Ghosted</option>
            </select>
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" size={16} />
          </div>

          {/* Industry filter */}
          <div className="relative">
            <select
              value={industryFilter}
              onChange={handleIndustryFilterChange}
              className="input"
              style={{ appearance: 'none', WebkitAppearance: 'none' }}
            >
              <option value="all">All Industries</option>
              {Object.entries(INDUSTRY_LABELS).map(([key, value]) => (
                <option key={key} value={key}>
                  {value}
                </option>
              ))}
            </select>
            <Layers className="absolute right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" size={16} />
          </div>
        </div>
      </div>

      {/* Applications list (Table for Desktop, Cards for Mobile) */}
      {filteredApplications.length === 0 ? (
        <div className="card p-12 text-center text-secondary">
          <Briefcase size={40} className="mx-auto text-muted mb-4" />
          <h3 className="text-lg font-semibold text-primary mb-1">No applications found</h3>
          <p className="text-sm text-muted">
            Try adjusting your search criteria or add an application manually.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block card glass-strong p-0 overflow-hidden mb-4">
            <table className="table w-full">
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', padding: '16px 20px' }}>Company</th>
                  <th style={{ textAlign: 'left', padding: '16px 20px' }}>Job Title</th>
                  <th style={{ textAlign: 'left', padding: '16px 20px' }}>Industry</th>
                  <th style={{ textAlign: 'left', padding: '16px 20px' }}>Applied Date</th>
                  <th style={{ textAlign: 'left', padding: '16px 20px' }}>Status</th>
                  <th style={{ textAlign: 'center', padding: '16px 20px', width: '150px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedApps.map((app) => (
                  <tr key={app.id} className="hover:bg-hover">
                    <td style={{ padding: '16px 20px' }}>
                      <Link
                        href={`/companies/${app.companyName.toLowerCase().trim()}`}
                        className="font-bold text-primary flex items-center gap-1.5 hover:text-accent transition-fast"
                      >
                        {app.companyName}
                        <ExternalLink size={12} className="text-muted" />
                      </Link>
                    </td>
                    <td style={{ padding: '16px 20px', color: 'var(--text-secondary)' }}>
                      {app.jobTitle || 'Software Engineer'}
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <span
                        className="text-xs font-semibold px-2 py-0.5 rounded border"
                        style={{
                          background: 'var(--bg-tertiary)',
                          borderColor: 'var(--border)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {INDUSTRY_LABELS[app.industry as Industry] || app.industry}
                      </span>
                    </td>
                    <td style={{ padding: '16px 20px', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                      {new Date(app.appliedAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <span className={`badge ${getStatusBadgeClass(app.status)}`}>
                        {getStatusLabel(app.status)}
                      </span>
                    </td>
                    <td style={{ padding: '16px 20px', textAlign: 'center' }}>
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleOpenEdit(app)}
                          className="btn btn-ghost btn-icon"
                          style={{ padding: '6px' }}
                          title="Edit application"
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          onClick={() => handleOpenDelete(app)}
                          className="btn btn-ghost btn-icon text-danger"
                          style={{ padding: '6px', color: 'var(--danger)' }}
                          title="Delete application"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Grid View */}
          <div className="grid grid-cols-1 gap-4 md:hidden mb-4">
            {paginatedApps.map((app) => (
              <div key={app.id} className="card p-4 flex flex-col gap-3">
                <div className="flex justify-between items-start">
                  <div>
                    <Link
                      href={`/companies/${app.companyName.toLowerCase().trim()}`}
                      className="font-bold text-lg text-primary flex items-center gap-1.5"
                    >
                      {app.companyName}
                      <ExternalLink size={14} className="text-muted" />
                    </Link>
                    <span className="text-sm text-secondary block mt-0.5">
                      {app.jobTitle || 'Software Engineer'}
                    </span>
                  </div>
                  <span className={`badge ${getStatusBadgeClass(app.status)}`}>
                    {getStatusLabel(app.status)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between text-xs text-muted pt-2 border-top" style={{ borderColor: 'var(--border)' }}>
                  <span>
                    Applied:{' '}
                    {new Date(app.appliedAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                  <span
                    className="px-1.5 py-0.5 rounded"
                    style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border)' }}
                  >
                    {INDUSTRY_LABELS[app.industry as Industry] || app.industry}
                  </span>
                </div>

                {app.notes && (
                  <p className="text-xs text-muted bg-tertiary p-2 rounded-md truncate max-w-full" style={{ background: 'var(--bg-tertiary)' }}>
                    📝 {app.notes}
                  </p>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => handleOpenEdit(app)}
                    className="btn btn-secondary btn-sm flex items-center gap-1"
                    style={{ padding: '6px 12px' }}
                  >
                    <Edit2 size={13} />
                    Edit
                  </button>
                  <button
                    onClick={() => handleOpenDelete(app)}
                    className="btn btn-ghost btn-sm text-danger flex items-center gap-1"
                    style={{ color: 'var(--danger)', padding: '6px 12px' }}
                  >
                    <Trash2 size={13} />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex justify-between items-center mt-6">
              <span className="text-xs text-muted">
                Showing {startIndex + 1} to {Math.min(startIndex + ITEMS_PER_PAGE, totalItems)} of{' '}
                {totalItems} entries
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="btn btn-secondary btn-icon"
                  style={{ padding: '8px', minWidth: 'auto' }}
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="text-sm font-semibold px-2">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="btn btn-secondary btn-icon"
                  style={{ padding: '8px', minWidth: 'auto' }}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* ADD APPLICATION MODAL */}
      {isAddModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            background: 'var(--bg-overlay)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            backdropFilter: 'blur(4px)',
          }}
        >
          <div
            className="card glass-strong w-full animate-fadeIn"
            style={{ maxWidth: '500px', padding: '24px', position: 'relative', border: '1px solid var(--border-accent)' }}
          >
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="btn btn-icon"
              style={{ position: 'absolute', right: '16px', top: '16px', padding: '4px' }}
            >
              <X size={18} />
            </button>

            <h3 className="text-xl font-bold text-primary mb-4 flex items-center gap-2">
              <Plus size={20} className="text-accent" />
              Add Job Application
            </h3>

            {formError && (
              <div
                className="p-3 rounded-md text-sm text-danger mb-4"
                style={{ background: 'var(--danger-subtle)', border: '1px solid rgba(239, 68, 68, 0.2)' }}
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleAddSubmit} className="flex flex-col gap-4">
              <div>
                <label className="text-xs font-semibold text-secondary mb-1 block">
                  Company Name <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Google, Stripe"
                  value={formCompany}
                  onChange={(e) => setFormCompany(e.target.value)}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-secondary mb-1 block">Job Title</label>
                <input
                  type="text"
                  placeholder="e.g. Frontend Engineer, Product Manager"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="input"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-secondary mb-1 block">Status</label>
                  <div className="relative">
                    <select
                      value={formStatus}
                      onChange={(e) => setFormStatus(e.target.value)}
                      className="input"
                      style={{ appearance: 'none', WebkitAppearance: 'none' }}
                    >
                      <option value="applied">Applied</option>
                      <option value="in_process">In Process</option>
                      <option value="interview">Interview</option>
                      <option value="rejected">Rejected</option>
                      <option value="offer">Offer</option>
                      <option value="ghosted">Ghosted</option>
                    </select>
                    <Briefcase className="absolute right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" size={14} />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-secondary mb-1 block">Applied Date</label>
                  <div className="relative">
                    <input
                      type="date"
                      value={formAppliedAt}
                      onChange={(e) => setFormAppliedAt(e.target.value)}
                      className="input"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-secondary mb-1 block">Notes</label>
                <textarea
                  placeholder="Insert notes, description, or job link..."
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="input"
                  rows={3}
                  style={{ resize: 'vertical' }}
                />
              </div>

              <div className="flex justify-end gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="btn btn-secondary"
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isLoading}>
                  {isLoading ? 'Creating...' : 'Create Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT APPLICATION MODAL */}
      {isEditModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            background: 'var(--bg-overlay)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            backdropFilter: 'blur(4px)',
          }}
        >
          <div
            className="card glass-strong w-full animate-fadeIn"
            style={{ maxWidth: '500px', padding: '24px', position: 'relative', border: '1px solid var(--border-accent)' }}
          >
            <button
              onClick={() => setIsEditModalOpen(false)}
              className="btn btn-icon"
              style={{ position: 'absolute', right: '16px', top: '16px', padding: '4px' }}
            >
              <X size={18} />
            </button>

            <h3 className="text-xl font-bold text-primary mb-4 flex items-center gap-2">
              <Edit2 size={20} className="text-accent" />
              Edit Application
            </h3>

            {formError && (
              <div
                className="p-3 rounded-md text-sm text-danger mb-4"
                style={{ background: 'var(--danger-subtle)', border: '1px solid rgba(239, 68, 68, 0.2)' }}
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="flex flex-col gap-4">
              <div>
                <label className="text-xs font-semibold text-secondary mb-1 block">Company Name</label>
                <input
                  type="text"
                  value={formCompany}
                  onChange={(e) => setFormCompany(e.target.value)}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-secondary mb-1 block">Job Title</label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="input"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-secondary mb-1 block">Status</label>
                  <div className="relative">
                    <select
                      value={formStatus}
                      onChange={(e) => setFormStatus(e.target.value)}
                      className="input"
                      style={{ appearance: 'none', WebkitAppearance: 'none' }}
                    >
                      <option value="applied">Applied</option>
                      <option value="in_process">In Process</option>
                      <option value="interview">Interview</option>
                      <option value="rejected">Rejected</option>
                      <option value="offer">Offer</option>
                      <option value="ghosted">Ghosted</option>
                    </select>
                    <Briefcase className="absolute right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" size={14} />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-secondary mb-1 block">Applied Date</label>
                  <div className="relative">
                    <input
                      type="date"
                      value={formAppliedAt}
                      onChange={(e) => setFormAppliedAt(e.target.value)}
                      className="input"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="text-xs font-semibold text-secondary mb-1 block">Industry Category</label>
                  <div className="relative">
                    <select
                      value={formIndustry}
                      onChange={(e) => setFormIndustry(e.target.value)}
                      className="input"
                      style={{ appearance: 'none', WebkitAppearance: 'none' }}
                    >
                      {Object.entries(INDUSTRY_LABELS).map(([key, value]) => (
                        <option key={key} value={key}>
                          {value}
                        </option>
                      ))}
                    </select>
                    <Layers className="absolute right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" size={14} />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-secondary mb-1 block">Notes</label>
                <textarea
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="input"
                  rows={3}
                  style={{ resize: 'vertical' }}
                />
              </div>

              <div className="flex justify-end gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="btn btn-secondary"
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isLoading}>
                  {isLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {isDeleteModalOpen && currentApp && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            background: 'var(--bg-overlay)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            backdropFilter: 'blur(4px)',
          }}
        >
          <div
            className="card glass-strong w-full animate-fadeIn"
            style={{ maxWidth: '400px', padding: '24px', position: 'relative', border: '1px solid var(--danger-subtle)' }}
          >
            <button
              onClick={() => setIsDeleteModalOpen(false)}
              className="btn btn-icon"
              style={{ position: 'absolute', right: '16px', top: '16px', padding: '4px' }}
            >
              <X size={18} />
            </button>

            <h3 className="text-lg font-bold text-primary mb-2 flex items-center gap-2 text-danger" style={{ color: 'var(--danger)' }}>
              <Trash2 size={18} />
              Delete Application
            </h3>

            <p className="text-sm text-secondary mb-6 leading-relaxed">
              Are you sure you want to delete your application for{' '}
              <strong className="text-primary">{currentApp.companyName}</strong>? This will permanently
              delete this application record and all related sync email log entries. This action cannot be undone.
            </p>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                className="btn btn-secondary"
                disabled={isLoading}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="btn btn-danger"
                disabled={isLoading}
                style={{ background: 'var(--danger)', color: '#fff' }}
              >
                {isLoading ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
