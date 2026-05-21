'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession, signIn } from 'next-auth/react';
import {
  Briefcase,
  Mail,
  Users,
  Bell,
  CheckCircle,
  TrendingUp,
  ArrowRight,
  Shield,
  Gauge,
  Calendar,
  X,
} from 'lucide-react';
import Navbar from '@/components/Navbar';

export default function LandingPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session) {
      router.push('/dashboard');
    }
  }, [session, router]);

  const handleSignIn = () => {
    signIn('google', { callbackUrl: '/dashboard' });
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      <main style={{ flex: 1 }}>
        {/* Hero Section */}
        <section className="relative overflow-hidden py-16 md:py-24 text-center">
          <div className="container container-sm">
            <div
              className="badge badge-applied badge-pulse mb-4"
              style={{ padding: '6px 16px', fontSize: '0.8125rem' }}
            >
              🚀 Now tracking 3000+ jobs automatically
            </div>
            
            <h1
              className="text-4xl md:text-6xl font-black leading-tight mb-6"
              style={{ letterSpacing: '-0.03em' }}
            >
              Stop manually tracking your{' '}
              <span className="text-gradient">Job Applications</span>
            </h1>

            <p className="text-lg md:text-xl text-secondary mb-8 leading-relaxed">
              Connect your Gmail, and let GetJob automatically parse, categorize, and track your
              applications, interviews, and rejections. 100% free, private, and secure.
            </p>

            <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
              <button onClick={handleSignIn} className="btn btn-primary btn-lg w-full sm:w-auto">
                Get Started Free with Google
                <ArrowRight size={18} />
              </button>
              <a
                href="#features"
                className="btn btn-secondary btn-lg w-full sm:w-auto"
              >
                Learn More
              </a>
            </div>

            <div className="flex items-center justify-center gap-6 mt-8 text-xs text-muted">
              <span className="flex items-center gap-1.5">
                <Shield size={14} className="text-success" />
                Read-only Access
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <CheckCircle size={14} className="text-success" />
                No ads, no fees
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Users size={14} className="text-success" />
                Share with friends
              </span>
            </div>
          </div>
        </section>

        {/* Dashboard Preview Mockup */}
        <section className="py-8">
          <div className="container">
            <div
              className="card glass-strong mx-auto"
              style={{
                maxWidth: '1000px',
                padding: '0',
                border: '1px solid var(--border-accent)',
                boxShadow: 'var(--shadow-glow-accent)',
              }}
            >
              {/* Fake Browser Top Bar */}
              <div
                style={{
                  background: 'var(--bg-tertiary)',
                  padding: '12px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  borderBottom: '1px solid var(--border)',
                }}
              >
                <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ef4444' }} />
                <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#f59e0b' }} />
                <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#10b981' }} />
                <div
                  style={{
                    background: 'var(--bg-primary)',
                    borderRadius: '6px',
                    fontSize: '11px',
                    padding: '4px 24px',
                    marginLeft: '24px',
                    width: '240px',
                    textAlign: 'center',
                    color: 'var(--text-muted)',
                  }}
                >
                  getjob.dev/dashboard
                </div>
              </div>

              {/* Fake Dashboard Content */}
              <div className="p-6 md:p-8" style={{ background: 'var(--bg-primary)' }}>
                {/* Stats Grid */}
                <div className="stats-grid mb-8">
                  <div className="stat-card" style={{ transform: 'none' }}>
                    <div className="stat-card-icon stat-card-icon-blue">
                      <Briefcase size={20} />
                    </div>
                    <div className="stat-card-value">148</div>
                    <div className="stat-card-label">Total Applications</div>
                  </div>
                  <div className="stat-card" style={{ transform: 'none' }}>
                    <div className="stat-card-icon stat-card-icon-purple">
                      <Calendar size={20} />
                    </div>
                    <div className="stat-card-value">12</div>
                    <div className="stat-card-label">Interviews Scheduled</div>
                  </div>
                  <div className="stat-card" style={{ transform: 'none' }}>
                    <div className="stat-card-icon stat-card-icon-red">
                      <X size={20} />
                    </div>
                    <div className="stat-card-value">84</div>
                    <div className="stat-card-label">Rejections</div>
                  </div>
                  <div className="stat-card" style={{ transform: 'none' }}>
                    <div className="stat-card-icon stat-card-icon-green">
                      <CheckCircle size={20} />
                    </div>
                    <div className="stat-card-value">3</div>
                    <div className="stat-card-label">Offers Received</div>
                  </div>
                </div>

                {/* Split Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Applied vs Rejected Gauge */}
                  <div className="card">
                    <div className="card-header">
                      <span className="card-title">Applied vs Rejected Ratio</span>
                      <span className="badge badge-rejected">56.7% Rejections</span>
                    </div>
                    <div className="card-body">
                      <div
                        style={{
                          height: '8px',
                          background: 'var(--bg-tertiary)',
                          borderRadius: '4px',
                          overflow: 'hidden',
                          display: 'flex',
                        }}
                      >
                        <div style={{ width: '43.3%', background: 'var(--accent)' }} />
                        <div style={{ width: '56.7%', background: 'var(--danger)' }} />
                      </div>
                      <div className="flex justify-between text-xs mt-2 text-muted">
                        <span>43.3% Response Rate</span>
                        <span>56.7% Rejected</span>
                      </div>
                    </div>
                  </div>

                  {/* Leaderboard Preview */}
                  <div className="card">
                    <div className="card-header">
                      <span className="card-title">Weekly Friends Leaderboard</span>
                      <span className="badge badge-applied">Rank #2</span>
                    </div>
                    <div className="card-body">
                      <div className="flex flex-col gap-2">
                        <div
                          className="flex items-center justify-between p-2 rounded-md"
                          style={{ background: 'var(--bg-hover)' }}
                        >
                          <span className="font-semibold">🥇 1. Priya</span>
                          <span className="text-sm font-medium">42 Apps (3 Interviews)</span>
                        </div>
                        <div
                          className="flex items-center justify-between p-2 rounded-md"
                          style={{ background: 'var(--accent-subtle)', border: '1px solid var(--border-accent)' }}
                        >
                          <span className="font-semibold text-accent">🥈 2. You</span>
                          <span className="text-sm font-semibold text-accent">38 Apps (2 Interviews)</span>
                        </div>
                        <div
                          className="flex items-center justify-between p-2 rounded-md"
                          style={{ background: 'var(--bg-hover)' }}
                        >
                          <span className="font-semibold">🥉 3. Alex</span>
                          <span className="text-sm font-medium">31 Apps (1 Interview)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-20">
          <div className="container">
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">
              Designed to make the job search{' '}
              <span className="text-gradient">less exhausting</span>
            </h2>
            <p className="text-center text-secondary mb-16 max-w-2xl mx-auto">
              GetJob connects directly to your email, parsing messages in the background to compile
              your stats automatically. No manuals, no copy-pasting.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Feature 1 */}
              <div className="card card-interactive">
                <div className="stat-card-icon stat-card-icon-blue">
                  <Mail size={22} />
                </div>
                <h3 className="text-xl font-bold mb-2">Automated Gmail Scanner</h3>
                <p className="text-sm text-secondary leading-relaxed">
                  On signup, scans all historical emails for application receipts, updates, and rejections. 
                  Thereafter, checks every 3 hours for new updates automatically.
                </p>
              </div>

              {/* Feature 2 */}
              <div className="card card-interactive">
                <div className="stat-card-icon stat-card-icon-purple">
                  <Bell size={22} />
                </div>
                <h3 className="text-xl font-bold mb-2">Re-Apply Reminders</h3>
                <p className="text-sm text-secondary leading-relaxed">
                  Stale applications with no response for 2 weeks are auto-flagged. Get notified to follow
                  up or apply to other positions.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="card card-interactive">
                <div className="stat-card-icon stat-card-icon-green">
                  <Users size={22} />
                </div>
                <h3 className="text-xl font-bold mb-2">Friends Leaderboard</h3>
                <p className="text-sm text-secondary leading-relaxed">
                  Gamify the search with friends. Share a private link, opt-in to the leaderboard, and stay
                  motivated together.
                </p>
              </div>

              {/* Feature 4 */}
              <div className="card card-interactive">
                <div className="stat-card-icon stat-card-icon-amber">
                  <TrendingUp size={22} />
                </div>
                <h3 className="text-xl font-bold mb-2">Response Time Insights</h3>
                <p className="text-sm text-secondary leading-relaxed">
                  Analyze average response times by company and industry. Know who responds quickly and which
                  sectors take longest.
                </p>
              </div>

              {/* Feature 5 */}
              <div className="card card-interactive">
                <div className="stat-card-icon stat-card-icon-blue">
                  <Gauge size={22} />
                </div>
                <h3 className="text-xl font-bold mb-2">Daily Digest & Push</h3>
                <p className="text-sm text-secondary leading-relaxed">
                  Receive a daily email digest summarizing your progress, and get immediate push notifications
                  on rejections or interviews.
                </p>
              </div>

              {/* Feature 6 */}
              <div className="card card-interactive">
                <div className="stat-card-icon stat-card-icon-purple">
                  <Shield size={22} />
                </div>
                <h3 className="text-xl font-bold mb-2">100% Free & Secure</h3>
                <p className="text-sm text-secondary leading-relaxed">
                  Built using free-tier services. We request only read-only Gmail API scopes, and never modify, delete,
                  or sell your email data.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Banner */}
        <section className="py-16 text-center" style={{ background: 'var(--bg-secondary)' }}>
          <div className="container container-sm">
            <h2 className="text-3xl font-bold mb-4">Start tracking your job search today</h2>
            <p className="text-secondary mb-8 max-w-xl mx-auto">
              Join your friends and take control of your career pipeline. Create your account in just 2 clicks.
            </p>
            <button onClick={handleSignIn} className="btn btn-primary btn-lg">
              Sign In with Google
              <ArrowRight size={18} />
            </button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-8 border-top" style={{ borderColor: 'var(--border)' }}>
        <div className="container flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted">
          <span className="font-semibold">GetJob © 2026</span>
          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-accent">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-accent">Terms of Service</Link>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="hover:text-accent">
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
