'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import {
  Briefcase,
  Calendar,
  X,
  CheckCircle,
  Clock,
  Mail,
  AlertTriangle,
  Play,
  TrendingUp,
  RefreshCw,
  Users,
} from 'lucide-react';
import Heatmap from './Heatmap';
import IndustryChart from './IndustryChart';
import ReminderList from './ReminderList';

interface Application {
  id: string;
  companyName: string;
  jobTitle: string | null;
  status: string;
  industry: string;
  appliedAt: string | Date;
}

interface User {
  id: string;
  name: string | null;
  lastSyncAt: string | Date | null;
  leaderboardOptIn: boolean;
}

interface DashboardContentProps {
  user: User;
  applications: Application[];
  reminders: any[];
  recentActivity: any[];
  leaderboard: any[];
  industryStats: any[];
  stats: {
    applied: number;
    in_process: number;
    interview: number;
    rejected: number;
    offer: number;
    ghosted: number;
  };
}

export default function DashboardContent({
  user,
  applications,
  reminders,
  recentActivity,
  leaderboard,
  industryStats,
  stats,
}: DashboardContentProps) {
  const router = useRouter();
  const [scanPhase, setScanPhase] = useState<'idle' | 'scanning' | 'complete' | 'error'>('idle');
  const [processedCount, setProcessedCount] = useState(0);
  const [newAppsFound, setNewAppsFound] = useState(0);
  const [progressPercent, setProgressPercent] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const startInitialScan = async () => {
    setScanPhase('scanning');
    setProcessedCount(0);
    setNewAppsFound(0);
    setProgressPercent(5);
    setErrorMessage(null);

    let pageToken: string | undefined = undefined;
    let keepScanning = true;
    let totalEstimated = 100;
    let accumulatedProcessed = 0;

    try {
      while (keepScanning) {
        const res: Response = await fetch('/api/gmail/scan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pageToken }),
        });

        if (!res.ok) {
          throw new Error('Gmail scan API returned an error');
        }

        const data: {
          emailsProcessed: number;
          newApplicationsFound: number;
          totalMessagesEstimate?: number;
          nextPageToken?: string;
        } = await res.json();
        
        accumulatedProcessed += data.emailsProcessed;
        setProcessedCount(accumulatedProcessed);
        setNewAppsFound((prev) => prev + data.newApplicationsFound);
        
        totalEstimated = Math.max(totalEstimated, data.totalMessagesEstimate || 100);
        const percent = Math.min(Math.round((accumulatedProcessed / totalEstimated) * 100), 98);
        setProgressPercent(percent);

        pageToken = data.nextPageToken;
        if (!pageToken) {
          keepScanning = false;
        }
      }

      setScanPhase('complete');
      setProgressPercent(100);
      
      // Auto-reload data after 2 seconds
      setTimeout(() => {
        router.refresh();
        window.location.reload();
      }, 2000);

    } catch (err: any) {
      console.error(err);
      setScanPhase('error');
      setErrorMessage(err.message || 'An error occurred during scanning. Please try again.');
    }
  };

  // Check if first-time user
  const needsInitialScan = user.lastSyncAt === null;

  if (needsInitialScan || scanPhase === 'scanning' || scanPhase === 'complete') {
    return (
      <div className="container container-sm py-16 text-center">
        <div className="card glass-strong p-8 md:p-12">
          {scanPhase === 'idle' && (
            <>
              <div className="avatar-lg flex items-center justify-center mx-auto mb-6" style={{ background: 'var(--accent-subtle)', color: 'var(--accent)' }}>
                <Mail size={32} />
              </div>
              <h2 className="text-2xl md:text-3xl font-bold mb-3">Sync Your Gmail Workspace</h2>
              <p className="text-secondary mb-8 leading-relaxed">
                Welcome, <strong>{user.name || 'Job Seeker'}</strong>! To initialize your pipeline, GetJob will scan your Gmail inbox for job application receipts, updates, rejections, and interviews.
              </p>
              
              <div className="p-4 rounded-md mb-8 text-left text-xs" style={{ background: 'var(--bg-tertiary)', borderLeft: '3px solid var(--accent)' }}>
                <p className="font-semibold text-primary mb-1">🔒 Privacy & Security Info:</p>
                <ul style={{ listStyleType: 'disc', paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <li>We request <strong>Read-Only access</strong> to your emails. We cannot write or delete messages.</li>
                  <li>GetJob only parses emails matching job-related keywords (e.g. applications, interviews, rejections).</li>
                  <li>All processing happens locally on your secure server instance. Your data is private to you.</li>
                </ul>
              </div>

              <button onClick={startInitialScan} className="btn btn-primary btn-lg w-full">
                <Play size={18} fill="currentColor" />
                Start Initial Gmail Scan
              </button>
            </>
          )}

          {scanPhase === 'scanning' && (
            <>
              <div className="animate-spin flex items-center justify-center mx-auto mb-6" style={{ width: '48px', height: '48px', color: 'var(--accent)' }}>
                <RefreshCw size={48} />
              </div>
              <h2 className="text-2xl font-bold mb-2">Scanning Gmail Messages...</h2>
              <p className="text-sm text-secondary mb-6">
                Analyzing emails for application receipts and response threads. This can take a minute.
              </p>

              {/* Progress Bar Container */}
              <div className="w-full bg-tertiary rounded-full h-4 mb-6" style={{ background: 'var(--bg-tertiary)', borderRadius: '999px', overflow: 'hidden' }}>
                <div
                  className="bg-primary h-full transition-fast"
                  style={{
                    width: `${progressPercent}%`,
                    background: 'var(--gradient-primary)',
                    borderRadius: '999px',
                  }}
                />
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm mt-4">
                <div className="p-3 rounded-md" style={{ background: 'var(--bg-tertiary)' }}>
                  <span className="text-muted block text-xs">Emails Scanned</span>
                  <span className="text-lg font-bold text-primary">{processedCount}</span>
                </div>
                <div className="p-3 rounded-md" style={{ background: 'var(--bg-tertiary)' }}>
                  <span className="text-muted block text-xs">Applications Found</span>
                  <span className="text-lg font-bold text-success" style={{ color: 'var(--success)' }}>
                    {newAppsFound}
                  </span>
                </div>
              </div>
            </>
          )}

          {scanPhase === 'complete' && (
            <>
              <div className="avatar-lg flex items-center justify-center mx-auto mb-6" style={{ background: 'var(--success-subtle)', color: 'var(--success)' }}>
                <CheckCircle size={32} />
              </div>
              <h2 className="text-2xl font-bold mb-2 text-success" style={{ color: 'var(--success)' }}>Scan Complete!</h2>
              <p className="text-secondary mb-6">
                Successfully parsed and categorized <strong>{newAppsFound}</strong> applications from your Gmail workspace.
              </p>
              <p className="text-xs text-muted animate-pulse">
                Redirecting to dashboard...
              </p>
            </>
          )}

          {scanPhase === 'error' && (
            <>
              <div className="avatar-lg flex items-center justify-center mx-auto mb-6" style={{ background: 'var(--danger-subtle)', color: 'var(--danger)' }}>
                <AlertTriangle size={32} />
              </div>
              <h2 className="text-2xl font-bold mb-2 text-danger" style={{ color: 'var(--danger)' }}>Scan Failed</h2>
              <p className="text-secondary mb-6">
                {errorMessage}
              </p>
              <button onClick={startInitialScan} className="btn btn-primary w-full">
                Try Again
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  // Calculate active and rejection ratios
  const totalApplications = applications.length;
  const inProcessCount = stats.in_process + stats.interview;
  const rejectionRate = totalApplications > 0 ? Math.round((stats.rejected / totalApplications) * 100) : 0;
  const responseRate = totalApplications > 0 ? Math.round(((totalApplications - stats.applied - stats.ghosted) / totalApplications) * 100) : 0;

  // Sorting Leaderboard
  const sortedLeaderboard = [...leaderboard].sort((a, b) => b._count.applications - a._count.applications);
  const userRankIdx = sortedLeaderboard.findIndex((u) => u.id === user.id);
  const userRank = userRankIdx !== -1 ? userRankIdx + 1 : null;

  return (
    <div className="container py-8">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-primary">Dashboard</h1>
          <p className="text-sm text-secondary mt-1">
            Welcome back, <strong>{user.name}</strong>!
          </p>
        </div>
        {user.lastSyncAt && (
          <span className="text-xs text-secondary bg-card px-3 py-1.5 rounded-md border" style={{ borderColor: 'var(--border)' }}>
            ⏰ Auto-sync active • Last sync: {new Date(user.lastSyncAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({new Date(user.lastSyncAt).toLocaleDateString()})
          </span>
        )}
      </div>

      {/* Reminders section if stale apps exist */}
      <ReminderList initialReminders={reminders} />

      {/* Stats Cards Row */}
      <div className="stats-grid mb-8">
        <div className="stat-card">
          <div className="stat-card-icon stat-card-icon-blue">
            <Briefcase size={20} />
          </div>
          <div className="stat-card-value">{totalApplications}</div>
          <div className="stat-card-label">Total Applied</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon stat-card-icon-purple">
            <Calendar size={20} />
          </div>
          <div className="stat-card-value">{stats.interview}</div>
          <div className="stat-card-label">Interviews</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon stat-card-icon-red">
            <X size={20} />
          </div>
          <div className="stat-card-value">{stats.rejected}</div>
          <div className="stat-card-label">Rejections</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon stat-card-icon-green">
            <CheckCircle size={20} />
          </div>
          <div className="stat-card-value">{stats.offer}</div>
          <div className="stat-card-label">Offers</div>
        </div>
      </div>

      {/* Ratios and Heatmap Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Ratios Gauge Card */}
        <div className="card lg:col-span-1 flex flex-col justify-between">
          <div className="card-header">
            <span className="card-title">📉 Rejection & Response Rates</span>
          </div>
          <div className="card-body mt-2 flex-1 flex flex-col justify-center gap-6">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="font-medium text-secondary">Rejection Rate</span>
                <span className="font-bold text-danger" style={{ color: 'var(--danger)' }}>{rejectionRate}%</span>
              </div>
              <div style={{ height: '8px', background: 'var(--bg-tertiary)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${rejectionRate}%`, height: '100%', background: 'var(--danger)' }} />
              </div>
              <span className="text-xs text-muted mt-1 block">
                Percentage of applications ended in rejections.
              </span>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="font-medium text-secondary">Response Rate</span>
                <span className="font-bold text-accent" style={{ color: 'var(--accent)' }}>{responseRate}%</span>
              </div>
              <div style={{ height: '8px', background: 'var(--bg-tertiary)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${responseRate}%`, height: '100%', background: 'var(--accent)' }} />
              </div>
              <span className="text-xs text-muted mt-1 block">
                Percentage of applications that received a reply.
              </span>
            </div>
          </div>
        </div>

        {/* Heatmap Grid */}
        <div className="lg:col-span-2">
          <Heatmap applications={applications} />
        </div>
      </div>

      {/* Main Charts & Leaderboard section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Industry Pie Chart */}
        <div className="lg:col-span-2">
          <IndustryChart data={industryStats} />
        </div>

        {/* Leaderboard Card */}
        <div className="card flex flex-col">
          <div className="card-header">
            <span className="card-title flex items-center gap-2">
              <Users size={18} />
              Friends Leaderboard
            </span>
            {userRank && (
              <span className="badge badge-applied">Rank #{userRank}</span>
            )}
          </div>
          
          <div className="card-body mt-2 flex-1 flex flex-col">
            {!user.leaderboardOptIn ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
                <Users size={32} className="text-muted mb-2" />
                <span className="font-semibold text-sm block">Opt-in to Rank</span>
                <p className="text-xs text-muted mt-1 mb-4">
                  Gamify the search! Compare your stats against friends. Toggle leaderboard opt-in in settings.
                </p>
                <Link href="/settings" className="btn btn-secondary btn-sm">
                  Go to Settings
                </Link>
              </div>
            ) : sortedLeaderboard.length <= 1 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
                <Users size={32} className="text-muted mb-2" />
                <span className="font-semibold text-sm block">Invite Friends!</span>
                <p className="text-xs text-muted mt-1">
                  Share this website link with your friends to compile your weekly application runs together!
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-2 flex-1">
                {sortedLeaderboard.map((userRow, index) => {
                  const isCurrentUser = userRow.id === user.id;
                  let medal = '';
                  if (index === 0) medal = '🥇';
                  else if (index === 1) medal = '🥈';
                  else if (index === 2) medal = '🥉';
                  else medal = `${index + 1}.`;

                  return (
                    <div
                      key={userRow.id}
                      className="flex items-center justify-between p-2.5 rounded-md border"
                      style={{
                        background: isCurrentUser ? 'var(--accent-subtle)' : 'var(--bg-hover)',
                        borderColor: isCurrentUser ? 'var(--border-accent)' : 'var(--border)',
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs" style={{ width: '20px' }}>{medal}</span>
                        <div className="avatar avatar-sm border" style={{ borderColor: 'var(--border)', width: '24px', height: '24px' }}>
                          {userRow.image ? (
                            <img src={userRow.image} alt={userRow.name || 'User'} />
                          ) : (
                            <span>{userRow.name?.charAt(0) || 'U'}</span>
                          )}
                        </div>
                        <span className={`text-sm ${isCurrentUser ? 'font-bold text-accent' : 'font-medium'}`}>
                          {userRow.name} {isCurrentUser && '(You)'}
                        </span>
                      </div>
                      <span className={`text-xs font-semibold ${isCurrentUser ? 'text-accent' : 'text-secondary'}`}>
                        {userRow._count.applications} applications
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity Section */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">📨 Recent Activity</span>
          <Link href="/applications" className="btn btn-ghost btn-sm">
            View All Applications
          </Link>
        </div>
        <div className="card-body mt-2">
          {recentActivity.length === 0 ? (
            <div className="py-8 text-center text-secondary text-sm">
              No recent activity recorded
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {recentActivity.map((log) => {
                let badgeClass = 'badge-applied';
                let actionText = 'parsed application from';
                if (log.detectedStatus === 'rejected') {
                  badgeClass = 'badge-rejected';
                  actionText = 'received rejection from';
                } else if (log.detectedStatus === 'interview') {
                  badgeClass = 'badge-interview';
                  actionText = 'scheduled interview with';
                } else if (log.detectedStatus === 'offer') {
                  badgeClass = 'badge-offer';
                  actionText = 'received offer letter from';
                } else if (log.detectedStatus === 'in_process') {
                  badgeClass = 'badge-applied';
                  actionText = 'status updated to review at';
                }

                return (
                  <div
                    key={log.id}
                    className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3 rounded-md border"
                    style={{ background: 'var(--bg-tertiary)', borderColor: 'var(--border)' }}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 text-sm">
                        <span className="text-secondary">{actionText}</span>
                        <span className="font-bold text-primary">{log.application.companyName}</span>
                        <span className="text-xs text-muted truncate max-w-xs sm:max-w-md">
                          ({log.subject})
                        </span>
                      </div>
                      <span className="text-xs text-muted mt-1 block">
                        Received on {new Date(log.receivedAt).toLocaleDateString()} at{' '}
                        {new Date(log.receivedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <span className={`badge ${badgeClass} mt-2 sm:mt-0`}>
                      {log.detectedStatus}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
