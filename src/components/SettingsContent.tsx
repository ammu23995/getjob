'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from './Providers';
import {
  Sun,
  Moon,
  Mail,
  Bell,
  Trophy,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Clock,
} from 'lucide-react';

interface User {
  id: string;
  email: string;
  name: string | null;
  dailyEmailEnabled: boolean;
  notifyTime: string;
  leaderboardOptIn: boolean;
  theme: string;
  hasPushSubscription: boolean;
}

interface SettingsContentProps {
  user: User;
}

// Helper to convert VAPID public key
function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export default function SettingsContent({ user }: SettingsContentProps) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();

  // Settings State
  const [dailyEmail, setDailyEmail] = useState(user.dailyEmailEnabled);
  const [notifyTime, setNotifyTime] = useState(user.notifyTime);
  const [leaderboardOptIn, setLeaderboardOptIn] = useState(user.leaderboardOptIn);
  const [pushEnabled, setPushEnabled] = useState(user.hasPushSubscription);

  // Status logs/indicators
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [pushLoading, setPushLoading] = useState(false);

  // Notification time hours list (00:00 to 23:00)
  const hours = Array.from({ length: 24 }, (_, i) => {
    const hr = i.toString().padStart(2, '0');
    return `${hr}:00`;
  });

  // Track state changes to auto-save or show save button
  const handleSaveSettings = async (updates: {
    dailyEmailEnabled?: boolean;
    notifyTime?: string;
    leaderboardOptIn?: boolean;
    theme?: string;
  }) => {
    setIsSaving(true);
    setSaveStatus(null);

    try {
      const res = await fetch('/api/user/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save settings');

      setSaveStatus({ type: 'success', message: 'Settings saved successfully!' });
      setTimeout(() => setSaveStatus(null), 3000);
      router.refresh();
    } catch (err: any) {
      console.error(err);
      setSaveStatus({ type: 'error', message: err.message || 'Something went wrong' });
    } finally {
      setIsSaving(false);
    }
  };

  // Sync theme database record when toggle triggers local context change
  const handleThemeChange = (newTheme: 'dark' | 'light') => {
    setTheme(newTheme);
    handleSaveSettings({ theme: newTheme });
  };

  // Push Notification Toggle Logic
  const handlePushToggle = async () => {
    setPushLoading(true);
    setSaveStatus(null);

    try {
      if (!pushEnabled) {
        // 1. Request permission
        const permission = await Notification.requestPermission();
        if (permission !== 'granted') {
          throw new Error('Notification permission denied by browser.');
        }

        // 2. Register Service Worker (check if registered)
        if (!('serviceWorker' in navigator)) {
          throw new Error('Service Worker is not supported in this browser.');
        }

        const registration = await navigator.serviceWorker.register('/sw.js');
        await navigator.serviceWorker.ready;

        // 3. Subscribe with Push Manager
        const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
        if (!vapidPublicKey) {
          throw new Error('VAPID public key is missing from client environment variables.');
        }

        const subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
        });

        // 4. Send subscription to api
        const res = await fetch('/api/notifications/push', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ subscription }),
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || 'Failed to register subscription on server.');
        }

        setPushEnabled(true);
        setSaveStatus({ type: 'success', message: 'Web Push alerts enabled!' });
      } else {
        // Unsubscribe logic
        const registration = await navigator.serviceWorker.getRegistration();
        if (registration) {
          const subscription = await registration.pushManager.getSubscription();
          if (subscription) {
            await subscription.unsubscribe();
          }
        }

        // Remove from DB
        const res = await fetch('/api/notifications/push', {
          method: 'DELETE',
        });

        if (!res.ok) {
          throw new Error('Failed to unregister subscription on server.');
        }

        setPushEnabled(false);
        setSaveStatus({ type: 'success', message: 'Web Push alerts disabled.' });
      }
      setTimeout(() => setSaveStatus(null), 3000);
      router.refresh();
    } catch (err: any) {
      console.error(err);
      setSaveStatus({ type: 'error', message: err.message || 'Push registration failed.' });
    } finally {
      setPushLoading(false);
    }
  };

  // Manual Trigger Sync Button
  const handleManualSync = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    setSyncStatus('Retrieving latest Gmail headers...');

    try {
      const res = await fetch('/api/gmail/sync', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Sync process failed');

      setSyncStatus(`Completed: ${data.newApplicationsFound} new jobs imported.`);
      setTimeout(() => setSyncStatus(null), 5000);
      router.refresh();
    } catch (err: any) {
      console.error(err);
      setSyncStatus(`Error: ${err.message || 'Unknown network error'}`);
      setTimeout(() => setSyncStatus(null), 5000);
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="container py-8" style={{ maxWidth: '800px' }}>
      <div className="mb-8">
        <h1 className="text-3xl font-black text-primary">Settings</h1>
        <p className="text-sm text-secondary mt-1">
          Configure notifications, styling theme preferences, and sync credentials.
        </p>
      </div>

      {saveStatus && (
        <div
          className="card p-4 mb-6 flex items-center gap-3 animate-fadeIn"
          style={{
            background: saveStatus.type === 'success' ? 'var(--success-subtle)' : 'var(--danger-subtle)',
            border: `1px solid ${saveStatus.type === 'success' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
            color: saveStatus.type === 'success' ? 'var(--success)' : 'var(--danger)',
          }}
        >
          {saveStatus.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          <span className="text-sm font-semibold">{saveStatus.message}</span>
        </div>
      )}

      <div className="flex flex-col gap-6">
        {/* Theme Settings Card */}
        <div className="card glass-strong p-6">
          <h3 className="text-lg font-bold text-primary mb-4 flex items-center gap-2">
            {theme === 'dark' ? <Moon size={20} className="text-accent" /> : <Sun size={20} className="text-accent" />}
            Aesthetics Theme
          </h3>
          <p className="text-xs text-muted mb-4">
            Select your preferred visual appearance. Theme overrides are saved on your user profile.
          </p>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => handleThemeChange('dark')}
              className={`btn flex items-center justify-center gap-2 py-4 ${
                theme === 'dark' ? 'btn-primary' : 'btn-secondary'
              }`}
            >
              <Moon size={18} />
              <span>Premium Dark</span>
            </button>
            <button
              onClick={() => handleThemeChange('light')}
              className={`btn flex items-center justify-center gap-2 py-4 ${
                theme === 'light' ? 'btn-primary' : 'btn-secondary'
              }`}
            >
              <Sun size={18} />
              <span>Clean Light</span>
            </button>
          </div>
        </div>

        {/* Notifications Digest Card */}
        <div className="card glass-strong p-6">
          <h3 className="text-lg font-bold text-primary mb-4 flex items-center gap-2">
            <Mail size={20} className="text-accent" />
            Daily Email Digest
          </h3>
          <p className="text-xs text-muted mb-6">
            Get a summaries of new jobs, interview schedules, rejections, and re-apply reminders delivered straight to your Gmail.
          </p>

          <div className="flex flex-col gap-4">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm font-medium text-primary">Enable Daily Digest Email</span>
              <div className="relative">
                <input
                  type="checkbox"
                  checked={dailyEmail}
                  onChange={(e) => {
                    const val = e.target.checked;
                    setDailyEmail(val);
                    handleSaveSettings({ dailyEmailEnabled: val });
                  }}
                  className="sr-only"
                  style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }}
                />
                <div
                  style={{
                    width: '44px',
                    height: '24px',
                    backgroundColor: dailyEmail ? 'var(--accent)' : 'var(--bg-tertiary)',
                    borderRadius: '999px',
                    position: 'relative',
                    transition: 'background-color var(--transition)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div
                    style={{
                      width: '18px',
                      height: '18px',
                      backgroundColor: '#fff',
                      borderRadius: '50%',
                      position: 'absolute',
                      top: '2px',
                      left: dailyEmail ? '22px' : '2px',
                      transition: 'left var(--transition)',
                      boxShadow: 'var(--shadow)',
                    }}
                  />
                </div>
              </div>
            </label>

            {dailyEmail && (
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 pt-3 border-top" style={{ borderColor: 'var(--border)' }}>
                <span className="text-sm font-medium text-secondary flex items-center gap-1.5">
                  <Clock size={16} className="text-muted" />
                  Scheduled Delivery Hour
                </span>
                <select
                  value={notifyTime}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNotifyTime(val);
                    handleSaveSettings({ notifyTime: val });
                  }}
                  className="input"
                  style={{ maxWidth: '150px' }}
                >
                  {hours.map((hr) => (
                    <option key={hr} value={hr}>
                      {hr} (UTC)
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Real-time Web Push Card */}
        <div className="card glass-strong p-6">
          <h3 className="text-lg font-bold text-primary mb-4 flex items-center gap-2">
            <Bell size={20} className="text-accent" />
            Browser Push Notifications
          </h3>
          <p className="text-xs text-muted mb-6">
            Receive real-time desktop or mobile status alerts when rejections, interview invitations, or new applications are parsed from sync.
          </p>

          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-sm font-medium text-primary">Enable Push Alerts</span>
            <div className="relative">
              <input
                type="checkbox"
                checked={pushEnabled}
                onChange={handlePushToggle}
                disabled={pushLoading}
                className="sr-only"
                style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }}
              />
              <div
                style={{
                  width: '44px',
                  height: '24px',
                  backgroundColor: pushEnabled ? 'var(--accent)' : 'var(--bg-tertiary)',
                  borderRadius: '999px',
                  position: 'relative',
                  transition: 'background-color var(--transition)',
                  border: '1px solid var(--border)',
                  opacity: pushLoading ? 0.6 : 1,
                }}
              >
                <div
                  style={{
                    width: '18px',
                    height: '18px',
                    backgroundColor: '#fff',
                    borderRadius: '50%',
                    position: 'absolute',
                    top: '2px',
                    left: pushEnabled ? '22px' : '2px',
                    transition: 'left var(--transition)',
                    boxShadow: 'var(--shadow)',
                  }}
                />
              </div>
            </div>
          </label>
        </div>

        {/* Leaderboard Preferences Card */}
        <div className="card glass-strong p-6">
          <h3 className="text-lg font-bold text-primary mb-4 flex items-center gap-2">
            <Trophy size={20} className="text-accent" />
            Competitive Leaderboard
          </h3>
          <p className="text-xs text-muted mb-6">
            Opt-in to share your application metrics (counts, interview statuses, and response rates) on the public friends leaderboard.
          </p>

          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-sm font-medium text-primary">Opt-In to Friends Leaderboard</span>
            <div className="relative">
              <input
                type="checkbox"
                checked={leaderboardOptIn}
                onChange={(e) => {
                  const val = e.target.checked;
                  setLeaderboardOptIn(val);
                  handleSaveSettings({ leaderboardOptIn: val });
                }}
                className="sr-only"
                style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }}
              />
              <div
                style={{
                  width: '44px',
                  height: '24px',
                  backgroundColor: leaderboardOptIn ? 'var(--accent)' : 'var(--bg-tertiary)',
                  borderRadius: '999px',
                  position: 'relative',
                  transition: 'background-color var(--transition)',
                  border: '1px solid var(--border)',
                }}
              >
                <div
                  style={{
                    width: '18px',
                    height: '18px',
                    backgroundColor: '#fff',
                    borderRadius: '50%',
                    position: 'absolute',
                    top: '2px',
                    left: leaderboardOptIn ? '22px' : '2px',
                    transition: 'left var(--transition)',
                    boxShadow: 'var(--shadow)',
                  }}
                />
              </div>
            </div>
          </label>
        </div>

        {/* Sync Operations Card */}
        <div className="card glass-strong p-6">
          <h3 className="text-lg font-bold text-primary mb-4 flex items-center gap-2">
            <RefreshCw size={20} className="text-accent" />
            Gmail Sync & Account
          </h3>
          <p className="text-xs text-muted mb-4">
            Signed in as <strong className="text-primary">{user.email}</strong>. Track your pipeline or sync new messages manually below.
          </p>

          <div className="flex flex-col gap-3">
            <button
              onClick={handleManualSync}
              className="btn btn-secondary flex items-center justify-center gap-2 py-3"
              disabled={isSyncing}
            >
              <RefreshCw size={16} className={isSyncing ? 'animate-spin' : ''} style={{ animation: isSyncing ? 'spin 1s linear infinite' : 'none' }} />
              <span>{isSyncing ? 'Syncing Gmail...' : 'Force Sync Now'}</span>
            </button>
            {syncStatus && (
              <span className="text-xs text-center text-secondary bg-card py-2 px-3 rounded-md border" style={{ borderColor: 'var(--border)' }}>
                {syncStatus}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
