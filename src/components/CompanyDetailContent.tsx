'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Building2,
  Globe,
  ExternalLink,
  Calendar,
  Save,
  Clock,
  Mail,
  CheckCircle,
  Briefcase,
  AlertTriangle,
} from 'lucide-react';
import { INDUSTRY_LABELS, Industry } from '@/lib/companies';

interface EmailLog {
  id: string;
  applicationId: string;
  gmailMessageId: string;
  fromAddress: string;
  subject: string;
  snippet: string | null;
  detectedStatus: string;
  receivedAt: string;
}

interface Application {
  id: string;
  companyName: string;
  jobTitle: string | null;
  status: string;
  industry: string;
  notes: string | null;
  appliedAt: string;
  statusUpdatedAt: string;
  emailLogs: EmailLog[];
}

interface Company {
  id: string;
  name: string;
  displayName: string;
  domain: string | null;
  industry: string;
  logoUrl: string | null;
  careersUrl: string | null;
}

interface CompanyDetailContentProps {
  company: Company;
  applications: Application[];
}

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

export default function CompanyDetailContent({ company, applications: initialApplications }: CompanyDetailContentProps) {
  const router = useRouter();
  const [applications, setApplications] = useState<Application[]>(initialApplications);
  
  // Track notes per application ID
  const [notesState, setNotesState] = useState<Record<string, string>>(() => {
    const state: Record<string, string> = {};
    initialApplications.forEach((app) => {
      state[app.id] = app.notes || '';
    });
    return state;
  });

  // Saving state per application
  const [savingNotes, setSavingNotes] = useState<Record<string, boolean>>({});
  const [updatingStatus, setUpdatingStatus] = useState<Record<string, boolean>>({});

  const handleNotesChange = (appId: string, val: string) => {
    setNotesState((prev) => ({ ...prev, [appId]: val }));
  };

  const handleSaveNotes = async (appId: string) => {
    setSavingNotes((prev) => ({ ...prev, [appId]: true }));
    try {
      const res = await fetch('/api/applications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: appId,
          notes: notesState[appId],
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to save notes');
      }

      // Update local state notes
      const data = await res.json();
      setApplications(applications.map((app) => (app.id === appId ? { ...app, notes: data.notes } : app)));
      alert('Notes saved successfully!');
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Failed to save notes');
    } finally {
      setSavingNotes((prev) => ({ ...prev, [appId]: false }));
    }
  };

  const handleStatusChange = async (appId: string, newStatus: string) => {
    setUpdatingStatus((prev) => ({ ...prev, [appId]: true }));
    try {
      const res = await fetch('/api/applications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: appId,
          status: newStatus,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to update status');
      }

      const data = await res.json();
      setApplications(applications.map((app) => (app.id === appId ? { ...app, status: data.status } : app)));
      router.refresh();
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Failed to update status');
    } finally {
      setUpdatingStatus((prev) => ({ ...prev, [appId]: false }));
    }
  };

  // Compile all email logs for a chronological timeline
  const allTimelineLogs = applications
    .flatMap((app) =>
      app.emailLogs.map((log) => ({
        ...log,
        jobTitle: app.jobTitle,
      }))
    )
    .sort((a, b) => new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime());

  return (
    <div className="container py-8">
      {/* Back button */}
      <Link href="/companies" className="btn btn-ghost btn-sm flex items-center gap-1.5 mb-6 self-start w-fit text-secondary">
        <ArrowLeft size={16} />
        Back to Companies
      </Link>

      {/* Company Header Card */}
      <div className="card glass-strong p-6 md:p-8 mb-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-4">
            <div
              className="avatar-lg flex items-center justify-center rounded-md"
              style={{ background: 'var(--accent-subtle)', color: 'var(--accent)', width: '56px', height: '56px' }}
            >
              <Building2 size={28} />
            </div>
            <div>
              <h1 className="text-3xl font-black text-primary">{company.displayName}</h1>
              <div className="flex flex-wrap items-center gap-3 mt-1.5">
                <span
                  className="text-xs font-semibold px-2 py-0.5 rounded border"
                  style={{
                    background: 'var(--bg-tertiary)',
                    borderColor: 'var(--border)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {INDUSTRY_LABELS[company.industry as Industry] || company.industry}
                </span>
                {company.domain && (
                  <a
                    href={`https://${company.domain}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-secondary hover:text-accent flex items-center gap-1 transition-fast"
                  >
                    <Globe size={13} />
                    {company.domain}
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="flex gap-3 w-full md:w-auto">
            {company.careersUrl ? (
              <a
                href={company.careersUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-sm flex items-center justify-center gap-1.5 w-full md:w-auto"
              >
                Visit Careers Page
                <ExternalLink size={14} />
              </a>
            ) : (
              <a
                href={`https://www.google.com/search?q=${encodeURIComponent(company.displayName + ' careers')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm flex items-center justify-center gap-1.5 w-full md:w-auto"
              >
                Search Careers
                <ExternalLink size={14} />
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Applications List & Notes (Left 2 columns) */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <h2 className="text-xl font-bold text-primary flex items-center gap-2">
            <Briefcase size={20} className="text-accent" />
            Applications History ({applications.length})
          </h2>

          {applications.length === 0 ? (
            <div className="card p-8 text-center text-secondary">
              No applications registered for this company.
              <div className="mt-4">
                <Link href="/applications" className="btn btn-primary btn-sm">
                  Add Application
                </Link>
              </div>
            </div>
          ) : (
            applications.map((app, index) => {
              const isLatest = index === 0;
              const isSaving = savingNotes[app.id] || false;
              const isUpdating = updatingStatus[app.id] || false;

              return (
                <div
                  key={app.id}
                  className="card glass-strong p-6"
                  style={{ borderLeft: isLatest ? '4px solid var(--accent)' : '1px solid var(--border)' }}
                >
                  {/* Job title & header */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
                    <div>
                      <span className="text-xs text-muted block font-semibold uppercase tracking-wider">
                        {isLatest ? '🔥 Latest Application' : 'Previous Application'}
                      </span>
                      <h3 className="text-lg font-bold text-primary mt-0.5">
                        {app.jobTitle || 'Software Engineer'}
                      </h3>
                      <span className="text-xs text-muted">
                        Applied on {new Date(app.appliedAt).toLocaleDateString()}
                      </span>
                    </div>

                    <span className={`badge ${getStatusBadgeClass(app.status)}`}>
                      {getStatusLabel(app.status)}
                    </span>
                  </div>

                  {/* Inline Status Actions */}
                  <div className="mb-4">
                    <label className="text-xs font-semibold text-secondary mb-1.5 block">
                      Quick Status Update:
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {['applied', 'in_process', 'interview', 'offer', 'rejected', 'ghosted'].map((st) => (
                        <button
                          key={st}
                          onClick={() => handleStatusChange(app.id, st)}
                          disabled={isUpdating || app.status === st}
                          className="btn btn-secondary text-xs"
                          style={{
                            padding: '4px 10px',
                            background: app.status === st ? 'var(--accent-subtle)' : 'var(--bg-tertiary)',
                            borderColor: app.status === st ? 'var(--accent)' : 'var(--border)',
                            color: app.status === st ? 'var(--accent)' : 'var(--text-secondary)',
                            fontWeight: app.status === st ? 'bold' : 'normal',
                          }}
                        >
                          {getStatusLabel(st)}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Interview notes editor */}
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold text-secondary flex items-center justify-between">
                      <span>📝 Interview Prep & Follow-up Notes (Private)</span>
                      {notesState[app.id] !== (app.notes || '') && (
                        <span className="text-warning text-xs font-medium animate-pulse">Unsaved changes</span>
                      )}
                    </label>
                    <textarea
                      value={notesState[app.id]}
                      onChange={(e) => handleNotesChange(app.id, e.target.value)}
                      placeholder="Add interview questions, preparation material, key names, salary notes..."
                      className="input"
                      rows={5}
                      style={{ resize: 'vertical', fontSize: '0.875rem' }}
                    />
                    <div className="flex justify-end mt-1">
                      <button
                        onClick={() => handleSaveNotes(app.id)}
                        disabled={isSaving}
                        className="btn btn-primary btn-sm flex items-center gap-1.5"
                      >
                        <Save size={14} />
                        {isSaving ? 'Saving...' : 'Save Notes'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Email timeline (Right column) */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <h2 className="text-xl font-bold text-primary flex items-center gap-2">
            <Mail size={20} className="text-accent" />
            Email Activity
          </h2>

          <div className="card glass-strong p-5">
            {allTimelineLogs.length === 0 ? (
              <p className="text-sm text-secondary text-center py-8">
                No email activities tracked for this company. Gmail sync fetches threads automatically.
              </p>
            ) : (
              <div
                style={{
                  position: 'relative',
                  paddingLeft: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '24px',
                }}
              >
                {/* Vertical Line */}
                <div
                  style={{
                    position: 'absolute',
                    left: '5px',
                    top: '8px',
                    bottom: '8px',
                    width: '2px',
                    background: 'var(--border)',
                  }}
                />

                {allTimelineLogs.map((log) => {
                  let markerColor = 'var(--text-muted)';
                  if (log.detectedStatus === 'interview') markerColor = 'var(--purple)';
                  else if (log.detectedStatus === 'offer') markerColor = 'var(--success)';
                  else if (log.detectedStatus === 'rejected') markerColor = 'var(--danger)';
                  else if (log.detectedStatus === 'applied') markerColor = 'var(--accent)';

                  return (
                    <div key={log.id} style={{ position: 'relative' }}>
                      {/* Timeline Dot */}
                      <div
                        style={{
                          position: 'absolute',
                          left: '-20px',
                          top: '4px',
                          width: '12px',
                          height: '12px',
                          borderRadius: '50%',
                          background: markerColor,
                          border: '2px solid var(--bg-card-solid)',
                          transform: 'translateX(-5px)',
                          boxShadow: '0 0 8px rgba(0,0,0,0.3)',
                        }}
                      />

                      <div className="flex flex-col gap-1">
                        {/* Received time & Status badge */}
                        <div className="flex justify-between items-center flex-wrap gap-1">
                          <span className="text-[10px] text-muted flex items-center gap-1">
                            <Clock size={10} />
                            {new Date(log.receivedAt).toLocaleDateString()} at{' '}
                            {new Date(log.receivedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <span className={`badge ${getStatusBadgeClass(log.detectedStatus)}`} style={{ fontSize: '9px', padding: '1px 6px' }}>
                            {log.detectedStatus}
                          </span>
                        </div>

                        {/* Subject */}
                        <span className="text-xs font-bold text-primary truncate max-w-full">
                          {log.subject}
                        </span>

                        {/* Snippet */}
                        {log.snippet && (
                          <p
                            className="text-[11px] text-secondary leading-relaxed p-2 rounded"
                            style={{
                              background: 'var(--bg-primary)',
                              border: '1px solid var(--border)',
                              margin: '2px 0 0 0',
                            }}
                          >
                            {log.snippet}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
