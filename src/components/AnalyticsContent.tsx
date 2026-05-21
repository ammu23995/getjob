'use client';

import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  TrendingUp,
  Clock,
  Briefcase,
  Users,
  Award,
  ChevronRight,
  HelpCircle,
  Building,
} from 'lucide-react';
import { INDUSTRY_COLORS } from '@/lib/companies';

interface AnalyticsData {
  totalApps: number;
  statusCounts: {
    applied: number;
    in_process: number;
    interview: number;
    rejected: number;
    offer: number;
    ghosted: number;
  };
  funnelData: {
    name: string;
    count: number;
    percentage: number;
  }[];
  avgResponseTimeGlobal: number | null;
  avgResponseTimeByIndustry: {
    industry: string;
    label: string;
    avgDays: number;
    count: number;
  }[];
  avgResponseTimeByCompany: {
    company: string;
    avgDays: number;
    count: number;
  }[];
  industryData: {
    name: string;
    value: number;
  }[];
}

interface AnalyticsContentProps {
  data: AnalyticsData;
}

// Chart Colors
const FUNNEL_COLORS = ['#3b82f6', '#06b6d4', '#8b5cf6', '#10b981'];
const PIE_COLORS = ['#3b82f6', '#00d4aa', '#ff6d00', '#7c4dff', '#ff4081', '#ffab00', '#00bfa5', '#78909c'];

export default function AnalyticsContent({ data }: AnalyticsContentProps) {
  const {
    totalApps,
    statusCounts,
    funnelData,
    avgResponseTimeGlobal,
    avgResponseTimeByIndustry,
    avgResponseTimeByCompany,
    industryData,
  } = data;

  // Calculate reply count for rates
  const respondedCount = funnelData.find((f) => f.name === 'Responded')?.count || 0;
  const responseRate = totalApps > 0 ? Math.round((respondedCount / totalApps) * 100) : 0;
  const interviewRate = totalApps > 0 ? Math.round((statusCounts.interview / totalApps) * 100) : 0;
  const offerRate = totalApps > 0 ? Math.round((statusCounts.offer / totalApps) * 100) : 0;

  // Custom tooltip for Recharts
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div
          className="p-3 rounded-md border"
          style={{
            background: 'var(--bg-card-solid)',
            borderColor: 'var(--border-accent)',
            boxShadow: 'var(--shadow)',
          }}
        >
          <p className="font-bold text-sm text-primary">{payload[0].name}</p>
          <p className="text-xs text-accent mt-0.5" style={{ color: 'var(--accent)' }}>
            Applications: {payload[0].value}
          </p>
        </div>
      );
    }
    return null;
  };

  const CustomResponseTimeTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div
          className="p-3 rounded-md border"
          style={{
            background: 'var(--bg-card-solid)',
            borderColor: 'var(--border-accent)',
            boxShadow: 'var(--shadow)',
          }}
        >
          <p className="font-bold text-sm text-primary">{payload[0].payload.label || payload[0].payload.company}</p>
          <p className="text-xs text-accent mt-0.5" style={{ color: 'var(--accent)' }}>
            Avg Response: {payload[0].value} Days
          </p>
          <p className="text-[10px] text-muted mt-0.5">
            Based on {payload[0].payload.count} response{payload[0].payload.count > 1 ? 's' : ''}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="container py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-black text-primary">Analytics</h1>
        <p className="text-sm text-secondary mt-1">
          Performance metrics, conversion funnel, response times, and industry trends.
        </p>
      </div>

      {totalApps === 0 ? (
        <div className="card p-12 text-center text-secondary">
          <TrendingUp size={40} className="mx-auto text-muted mb-4" />
          <h3 className="text-lg font-semibold text-primary mb-1">No analytics data available</h3>
          <p className="text-sm text-muted">
            You need to have at least 1 job application in your pipeline to render analytics.
          </p>
        </div>
      ) : (
        <>
          {/* Top Metrics Row */}
          <div className="stats-grid mb-8">
            <div className="stat-card">
              <div className="stat-card-icon stat-card-icon-blue">
                <Briefcase size={20} />
              </div>
              <div className="stat-card-value">{totalApps}</div>
              <div className="stat-card-label">Total Applications</div>
            </div>

            <div className="stat-card">
              <div className="stat-card-icon stat-card-icon-purple">
                <TrendingUp size={20} />
              </div>
              <div className="stat-card-value">{responseRate}%</div>
              <div className="stat-card-label">Overall Response Rate</div>
            </div>

            <div className="stat-card">
              <div className="stat-card-icon stat-card-icon-amber">
                <Clock size={20} />
              </div>
              <div className="stat-card-value">
                {avgResponseTimeGlobal !== null ? `${avgResponseTimeGlobal} Days` : 'N/A'}
              </div>
              <div className="stat-card-label">Avg Response Time</div>
            </div>

            <div className="stat-card">
              <div className="stat-card-icon stat-card-icon-green">
                <Award size={20} />
              </div>
              <div className="stat-card-value">
                {statusCounts.offer > 0 ? `${Math.round((statusCounts.offer / totalApps) * 100)}%` : '0%'}
              </div>
              <div className="stat-card-label">Application-to-Offer %</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Conversion Funnel */}
            <div className="card glass-strong flex flex-col">
              <div className="card-header border-bottom pb-3" style={{ borderColor: 'var(--border)' }}>
                <span className="card-title">📊 Conversion Funnel</span>
              </div>
              <div className="card-body mt-4 flex-1 flex flex-col justify-between">
                <p className="text-xs text-muted mb-4">
                  Conversion metrics showing percentages of applications moving through pipeline stages.
                </p>
                
                {/* Visual funnels row */}
                <div className="flex flex-col gap-4 flex-1 justify-center mb-6">
                  {funnelData.map((stage, idx) => (
                    <div key={stage.name} className="flex flex-col gap-1">
                      <div className="flex justify-between text-sm font-semibold">
                        <span className="text-secondary">{stage.name}</span>
                        <span className="text-primary">
                          {stage.count} ({stage.percentage}%)
                        </span>
                      </div>
                      <div style={{ height: '24px', background: 'var(--bg-tertiary)', borderRadius: '4px', overflow: 'hidden', position: 'relative' }}>
                        <div
                          style={{
                            width: `${stage.percentage}%`,
                            height: '100%',
                            background: FUNNEL_COLORS[idx],
                            borderRadius: '4px',
                            transition: 'width 0.8s ease-out',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2 border-top pt-4 text-center text-xs text-secondary" style={{ borderColor: 'var(--border)' }}>
                  <div>
                    <span className="text-muted block text-[10px]">Response Rate</span>
                    <span className="font-bold text-accent" style={{ color: 'var(--accent)' }}>{responseRate}%</span>
                  </div>
                  <div>
                    <span className="text-muted block text-[10px]">Interview Rate</span>
                    <span className="font-bold text-purple" style={{ color: 'var(--purple)' }}>{interviewRate}%</span>
                  </div>
                  <div>
                    <span className="text-muted block text-[10px]">Offer Rate</span>
                    <span className="font-bold text-success" style={{ color: 'var(--success)' }}>{offerRate}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Industry Distribution Donut */}
            <div className="card glass-strong flex flex-col">
              <div className="card-header border-bottom pb-3" style={{ borderColor: 'var(--border)' }}>
                <span className="card-title">🏷️ Industry Distribution</span>
              </div>
              <div className="card-body mt-4 flex-1 flex flex-col lg:flex-row items-center justify-center gap-6">
                {industryData.length === 0 ? (
                  <p className="text-sm text-secondary">No industry data</p>
                ) : (
                  <>
                    <div style={{ width: '100%', height: '200px', maxWidth: '240px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={industryData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={3}
                            dataKey="value"
                          >
                            {industryData.map((entry, index) => {
                              return (
                                <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                              );
                            })}
                          </Pie>
                          <Tooltip content={<CustomTooltip />} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="flex flex-col gap-2 flex-1 w-full">
                      {industryData.map((entry, index) => {
                        const pct = Math.round((entry.value / totalApps) * 100);
                        return (
                          <div key={entry.name} className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-2">
                              <div
                                style={{
                                  width: '10px',
                                  height: '10px',
                                  borderRadius: '20%',
                                  background: PIE_COLORS[index % PIE_COLORS.length],
                                }}
                              />
                              <span className="font-medium text-secondary">{entry.name}</span>
                            </div>
                            <span className="font-bold text-primary">
                              {entry.value} ({pct}%)
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Response Time Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Avg Response times by Industry (Bar chart) */}
            <div className="card glass-strong lg:col-span-2 flex flex-col">
              <div className="card-header border-bottom pb-3" style={{ borderColor: 'var(--border)' }}>
                <span className="card-title">⏱️ Average Response Times by Industry</span>
              </div>
              <div className="card-body mt-4 flex-1" style={{ minHeight: '260px' }}>
                {avgResponseTimeByIndustry.length === 0 ? (
                  <p className="text-sm text-secondary text-center py-12">
                    No response time calculations available yet. (We compute response times based on when you get the first email from companies).
                  </p>
                ) : (
                  <div style={{ width: '100%', height: '100%', minHeight: '220px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={avgResponseTimeByIndustry}
                        layout="vertical"
                        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                        <XAxis type="number" stroke="var(--text-muted)" fontSize={11} label={{ value: 'Days to Respond', position: 'insideBottom', offset: -5 }} />
                        <YAxis dataKey="label" type="category" stroke="var(--text-muted)" fontSize={11} width={120} />
                        <Tooltip content={<CustomResponseTimeTooltip />} />
                        <Bar dataKey="avgDays" fill="var(--accent)" radius={[0, 4, 4, 0]}>
                          {avgResponseTimeByIndustry.map((entry, index) => {
                            const indKey = entry.industry;
                            const color = INDUSTRY_COLORS[indKey as keyof typeof INDUSTRY_COLORS] || 'var(--accent)';
                            return <Cell key={`cell-${index}`} fill={color} />;
                          })}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>

            {/* Fastest Responders list */}
            <div className="card glass-strong flex flex-col">
              <div className="card-header border-bottom pb-3" style={{ borderColor: 'var(--border)' }}>
                <span className="card-title flex items-center gap-2">
                  <Clock size={18} className="text-success" />
                  Fastest Responders (Top Companies)
                </span>
              </div>
              <div className="card-body mt-4 flex-1 flex flex-col gap-3">
                {avgResponseTimeByCompany.length === 0 ? (
                  <p className="text-sm text-secondary text-center py-12">
                    No company response calculations recorded.
                  </p>
                ) : (
                  avgResponseTimeByCompany.map((comp) => {
                    return (
                      <div
                        key={comp.company}
                        className="flex items-center justify-between p-3 rounded-md border"
                        style={{ background: 'var(--bg-tertiary)', borderColor: 'var(--border)' }}
                      >
                        <div className="flex flex-col gap-0.5">
                          <span className="font-bold text-primary">{comp.company}</span>
                          <span className="text-[10px] text-muted">
                            Based on {comp.count} communication{comp.count > 1 ? 's' : ''}
                          </span>
                        </div>
                        <span className="badge badge-offer text-xs" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
                          {comp.avgDays} Days
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
