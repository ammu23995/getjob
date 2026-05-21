'use client';

import React from 'react';

interface HeatmapProps {
  applications: {
    appliedAt: Date | string;
  }[];
}

export default function Heatmap({ applications }: HeatmapProps) {
  // Generate last 90 days
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  
  const dates: { dateStr: string; date: Date; count: number }[] = [];
  
  for (let i = 89; i >= 0; i--) {
    const d = new Date();
    d.setDate(today.getDate() - i);
    d.setHours(0, 0, 0, 0);
    
    const dateStr = d.toISOString().split('T')[0];
    dates.push({
      dateStr,
      date: d,
      count: 0,
    });
  }

  // Aggregate application counts per day
  applications.forEach((app) => {
    const appDate = new Date(app.appliedAt).toISOString().split('T')[0];
    const day = dates.find((d) => d.dateStr === appDate);
    if (day) {
      day.count += 1;
    }
  });

  // Helper for color intensity
  const getColorClass = (count: number) => {
    if (count === 0) return 'var(--bg-tertiary)';
    if (count === 1) return 'rgba(16, 185, 129, 0.25)'; // success light
    if (count === 2) return 'rgba(16, 185, 129, 0.5)';
    if (count === 3) return 'rgba(16, 185, 129, 0.75)';
    return 'var(--success)'; // success full
  };

  // Group by week (7 days per column)
  const weeks: typeof dates[] = [];
  let currentWeek: typeof dates = [];
  
  // To align weeks properly, we pad the first week if necessary
  const firstDayOfWeek = dates[0].date.getDay(); // 0 is Sunday
  
  // Pad beginning of the grid
  for (let p = 0; p < firstDayOfWeek; p++) {
    // dummy pad
  }

  dates.forEach((day, index) => {
    currentWeek.push(day);
    if (currentWeek.length === 7 || index === dates.length - 1) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  });

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  // Find distinct months represented in our timeline to show labels
  const monthLabels: { label: string; index: number }[] = [];
  let lastMonth = -1;
  dates.forEach((day, idx) => {
    const m = day.date.getMonth();
    if (m !== lastMonth && idx % 7 === 0) {
      monthLabels.push({ label: monthNames[m], index: Math.floor(idx / 7) });
      lastMonth = m;
    }
  });

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">📅 Activity Heatmap</span>
        <span className="text-xs text-secondary">Past 90 Days</span>
      </div>
      <div className="card-body overflow-auto" style={{ paddingBottom: 'var(--space-2)' }}>
        <div style={{ minWidth: '480px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          
          {/* Month Labels Row */}
          <div className="relative" style={{ height: '18px', fontSize: '11px', color: 'var(--text-muted)' }}>
            {monthLabels.map((lbl, i) => (
              <span
                key={i}
                className="absolute"
                style={{ left: `${lbl.index * 16}px` }}
              >
                {lbl.label}
              </span>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '6px' }}>
            {/* Day Labels Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '10px', color: 'var(--text-muted)', width: '24px', justifyContent: 'space-around', paddingRight: '4px' }}>
              <span>Mon</span>
              <span>Wed</span>
              <span>Fri</span>
            </div>

            {/* Heatmap Grid */}
            <div style={{ display: 'flex', gap: '6px' }}>
              {weeks.map((week, wIdx) => (
                <div key={wIdx} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {week.map((day) => (
                    <div
                      key={day.dateStr}
                      className="tooltip rounded-sm"
                      data-tooltip={`${day.count} applications on ${day.date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`}
                      style={{
                        width: '10px',
                        height: '10px',
                        backgroundColor: getColorClass(day.count),
                        transition: 'background-color 0.15s ease',
                        cursor: 'pointer',
                      }}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Legend Row */}
          <div className="flex justify-end items-center gap-2 mt-4" style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
            <span>Less</span>
            <div style={{ width: '8px', height: '8px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '1px' }} />
            <div style={{ width: '8px', height: '8px', backgroundColor: 'rgba(16, 185, 129, 0.25)', borderRadius: '1px' }} />
            <div style={{ width: '8px', height: '8px', backgroundColor: 'rgba(16, 185, 129, 0.5)', borderRadius: '1px' }} />
            <div style={{ width: '8px', height: '8px', backgroundColor: 'rgba(16, 185, 129, 0.75)', borderRadius: '1px' }} />
            <div style={{ width: '8px', height: '8px', backgroundColor: 'var(--success)', borderRadius: '1px' }} />
            <span>More</span>
          </div>
        </div>
      </div>
    </div>
  );
}
