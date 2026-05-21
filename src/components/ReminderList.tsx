'use client';

import React, { useState } from 'react';
import { Calendar, Bell, EyeOff, Clock, Ghost, ExternalLink } from 'lucide-react';
import { classifyCompany } from '@/lib/companies';

interface Application {
  id: string;
  companyName: string;
  jobTitle: string | null;
  appliedAt: Date | string;
}

interface ReminderListProps {
  initialReminders: Application[];
}

export default function ReminderList({ initialReminders }: ReminderListProps) {
  const [reminders, setReminders] = useState<Application[]>(initialReminders);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleAction = async (id: string, action: 'dismiss' | 'snooze' | 'ghost') => {
    setLoadingId(id);
    try {
      const res = await fetch('/api/reminders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationId: id, action }),
      });
      if (res.ok) {
        // Remove from list
        setReminders((prev) => prev.filter((r) => r.id !== id));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingId(null);
    }
  };

  if (reminders.length === 0) {
    return null; // Don't show anything if there are no reminders
  }

  return (
    <div className="card mb-6" style={{ borderLeft: '3px solid var(--warning)' }}>
      <div className="card-header">
        <span className="card-title flex items-center gap-2 text-warning" style={{ color: 'var(--warning)' }}>
          <Bell size={18} />
          Follow-up / Re-Apply Reminders
        </span>
        <span className="badge badge-ghosted">{reminders.length} flagged</span>
      </div>

      <div className="card-body mt-2">
        <p className="text-xs text-muted mb-4">
          The following applications were submitted over 2 weeks ago with no status changes. Gamify your pipeline:
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {reminders.map((app) => {
            const { careersUrl } = classifyCompany(app.companyName);
            const daysAgo = Math.floor(
              (Date.now() - new Date(app.appliedAt).getTime()) / (1000 * 60 * 60 * 24)
            );

            return (
              <div
                key={app.id}
                className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3 rounded-md border"
                style={{
                  background: 'var(--bg-tertiary)',
                  borderColor: 'var(--border)',
                  opacity: loadingId === app.id ? 0.6 : 1,
                }}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-primary">{app.companyName}</span>
                    {app.jobTitle && <span className="text-xs text-secondary">— {app.jobTitle}</span>}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-muted mt-1">
                    <Calendar size={12} />
                    <span>Applied {daysAgo} days ago</span>
                    <span>({new Date(app.appliedAt).toLocaleDateString()})</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-3 sm:mt-0 w-full sm:w-auto">
                  {/* Careers Page Link if available */}
                  {careersUrl && (
                    <a
                      href={careersUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary btn-sm flex items-center gap-1"
                      title="Open Careers Page"
                    >
                      <ExternalLink size={12} />
                      <span className="sm:hidden lg:inline">Careers</span>
                    </a>
                  )}

                  {/* Mark as Ghosted */}
                  <button
                    onClick={() => handleAction(app.id, 'ghost')}
                    disabled={loadingId !== null}
                    className="btn btn-secondary btn-sm flex items-center gap-1"
                    title="Mark as Ghosted"
                  >
                    <Ghost size={12} />
                    <span>Ghosted</span>
                  </button>

                  {/* Snooze 1 Week */}
                  <button
                    onClick={() => handleAction(app.id, 'snooze')}
                    disabled={loadingId !== null}
                    className="btn btn-secondary btn-sm flex items-center gap-1"
                    title="Snooze reminder for 1 week"
                  >
                    <Clock size={12} />
                    <span>Snooze</span>
                  </button>

                  {/* Dismiss */}
                  <button
                    onClick={() => handleAction(app.id, 'dismiss')}
                    disabled={loadingId !== null}
                    className="btn btn-ghost btn-sm flex items-center gap-1"
                    title="Dismiss reminder"
                  >
                    <EyeOff size={12} />
                    <span>Dismiss</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
