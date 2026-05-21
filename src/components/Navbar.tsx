'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signIn, signOut } from 'next-auth/react';
import { useTheme } from './Providers';
import {
  Briefcase,
  LayoutDashboard,
  Table,
  Building2,
  BarChart3,
  Settings,
  Sun,
  Moon,
  LogOut,
  RefreshCw,
  Menu,
  X,
  User as UserIcon,
} from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);

  const handleSync = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    setSyncStatus('Sync started...');
    try {
      const res = await fetch('/api/gmail/sync', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setSyncStatus(`Synced: ${data.newApplicationsFound} new applications`);
        setTimeout(() => setSyncStatus(null), 5000);
        // Refresh page data if applicable
        window.location.reload();
      } else {
        setSyncStatus('Sync failed');
        setTimeout(() => setSyncStatus(null), 5000);
      }
    } catch (err) {
      console.error(err);
      setSyncStatus('Sync error');
      setTimeout(() => setSyncStatus(null), 5000);
    } finally {
      setIsSyncing(false);
    }
  };

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Applications', href: '/applications', icon: Table },
    { name: 'Companies', href: '/companies', icon: Building2 },
    { name: 'Analytics', href: '/analytics', icon: BarChart3 },
    { name: 'Settings', href: '/settings', icon: Settings },
  ];

  const handleSignIn = () => {
    signIn('google', { callbackUrl: '/dashboard' });
  };

  // Render nothing or just basic landing nav on home page
  const isHome = pathname === '/';

  return (
    <nav className="glass sticky top-0 w-full" style={{ zIndex: 200, borderBottom: '1px solid var(--border)' }}>
      <div className="container" style={{ height: '70px', display: 'flex', alignItems: 'center', justifyContent: 'between-space' }}>
        <div className="flex items-center gap-6" style={{ justifyContent: 'space-between', width: '100%' }}>
          {/* Logo */}
          <Link href={session ? '/dashboard' : '/'} className="flex items-center gap-2">
            <div className="avatar-sm flex items-center justify-center rounded-md" style={{ background: 'var(--gradient-primary)', width: '32px', height: '32px' }}>
              <Briefcase size={18} style={{ color: '#fff' }} />
            </div>
            <span className="text-xl font-bold text-gradient">GetJob</span>
          </Link>

          {/* Desktop Nav Items */}
          {session && !isHome && (
            <div className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`btn btn-ghost btn-sm flex items-center gap-2 ${
                      isActive ? 'text-accent' : 'text-secondary'
                    }`}
                    style={{
                      background: isActive ? 'var(--accent-subtle)' : 'transparent',
                      color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                    }}
                  >
                    <Icon size={16} />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </div>
          )}

          {/* User & Settings Controls */}
          <div className="flex items-center gap-3">
            {/* Sync Button (Only if signed in) */}
            {session && !isHome && (
              <div className="relative flex items-center gap-2">
                {syncStatus && (
                  <span className="hidden lg:inline text-xs text-secondary bg-card px-2 py-1 rounded-md border" style={{ borderColor: 'var(--border)' }}>
                    {syncStatus}
                  </span>
                )}
                <button
                  onClick={handleSync}
                  className="btn btn-secondary btn-sm flex items-center gap-1.5"
                  disabled={isSyncing}
                  title="Sync Gmail applications"
                >
                  <RefreshCw size={14} className={isSyncing ? 'animate-spin' : ''} style={{ animation: isSyncing ? 'spin 1s linear infinite' : 'none' }} />
                  <span className="hidden sm:inline">{isSyncing ? 'Syncing...' : 'Sync'}</span>
                </button>
              </div>
            )}

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="btn btn-icon"
              aria-label="Toggle theme"
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Profile Dropdown / Sign In */}
            {status === 'loading' ? (
              <div className="skeleton avatar avatar-sm" />
            ) : session ? (
              <div className="flex items-center gap-3">
                <div className="avatar avatar-sm border" style={{ borderColor: 'var(--border)' }}>
                  {session.user?.image ? (
                    <img src={session.user.image} alt={session.user.name || 'Profile'} />
                  ) : (
                    <UserIcon size={14} />
                  )}
                </div>
                <button
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="btn btn-ghost btn-icon hidden sm:flex"
                  title="Sign out"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <button onClick={handleSignIn} className="btn btn-primary btn-sm">
                Sign In
              </button>
            )}

            {/* Mobile Menu Button */}
            {session && !isHome && (
              <button
                className="btn btn-icon md:hidden"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Open navigation menu"
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Drawer menu */}
      {session && !isHome && mobileMenuOpen && (
        <div className="md:hidden glass" style={{ borderTop: '1px solid var(--border)', padding: '12px 16px' }}>
          <div className="flex flex-col gap-2">
            {navItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`btn btn-ghost flex items-center justify-start gap-3 w-full`}
                  style={{
                    background: isActive ? 'var(--accent-subtle)' : 'transparent',
                    color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                    padding: '10px 14px',
                  }}
                >
                  <Icon size={18} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                signOut({ callbackUrl: '/' });
              }}
              className="btn btn-ghost flex items-center justify-start gap-3 w-full text-danger"
              style={{ color: 'var(--danger)', padding: '10px 14px' }}
            >
              <LogOut size={18} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
