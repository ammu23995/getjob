'use client';

import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { INDUSTRY_LABELS, INDUSTRY_COLORS, Industry } from '@/lib/companies';

interface IndustryChartProps {
  data: {
    industry: string;
    _count: number;
  }[];
}

export default function IndustryChart({ data }: IndustryChartProps) {
  // Map raw DB data to industry chart structure
  const chartData = data
    .map((item) => {
      const ind = item.industry as Industry;
      return {
        name: INDUSTRY_LABELS[ind] || 'Other',
        value: item._count,
        color: INDUSTRY_COLORS[ind] || '#78909c',
      };
    })
    .sort((a, b) => b.value - a.value);

  const totalApps = chartData.reduce((acc, curr) => acc + curr.value, 0);

  if (totalApps === 0) {
    return (
      <div className="card h-full flex flex-col justify-center items-center py-12 text-center">
        <span className="text-secondary mb-2">No industry data available</span>
        <p className="text-xs text-muted">Complete a scan or log applications to see insights</p>
      </div>
    );
  }

  // Custom tooltip renderer for a premium look
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const pct = ((data.value / totalApps) * 100).toFixed(1);
      return (
        <div
          className="glass p-3 rounded-md shadow-lg border"
          style={{ background: 'var(--bg-card-solid)', borderColor: 'var(--border)' }}
        >
          <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
            {data.name}
          </p>
          <p className="text-xs text-accent mt-1">
            {data.value} applications ({pct}%)
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="card h-full flex flex-col">
      <div className="card-header">
        <span className="card-title">🏷️ Industry Distribution</span>
        <span className="text-xs text-secondary">Total Classified: {totalApps}</span>
      </div>
      <div className="card-body flex-1 flex flex-col items-center justify-center mt-2">
        <div style={{ width: '100%', height: '220px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={3}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Custom Legend to make it responsive and beautiful */}
        <div
          className="grid grid-cols-2 gap-x-4 gap-y-2 mt-4 w-full"
          style={{ fontSize: '11px', borderTop: '1px solid var(--divider)', paddingTop: '12px' }}
        >
          {chartData.map((item, idx) => {
            const pct = ((item.value / totalApps) * 100).toFixed(0);
            return (
              <div key={idx} className="flex items-center justify-between text-secondary">
                <div className="flex items-center gap-2 truncate">
                  <div
                    style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      backgroundColor: item.color,
                      flexShrink: 0,
                    }}
                  />
                  <span className="truncate">{item.name}</span>
                </div>
                <span className="font-semibold text-primary">{pct}%</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
