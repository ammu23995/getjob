/**
 * Notification helpers for GetJob
 * Handles daily email digests (Resend) and Web Push notifications.
 */

import { prisma } from './db';

// ─── Email Digest via Resend ─────────────────────────────────────────────────

interface DailyDigestData {
  userName: string;
  newApplications: number;
  newRejections: number;
  newInterviews: number;
  totalApplications: number;
  inProcess: number;
  interviews: number;
  rejected: number;
  ghosted: number;
  rejectionRate: number;
  staleCompanies: string[];
  leaderboardPosition: number;
  totalFriends: number;
}

/**
 * Build the daily digest email HTML
 */
function buildDigestHtml(data: DailyDigestData): string {
  const staleSection =
    data.staleCompanies.length > 0
      ? `
    <div style="background: #1e1b4b; border-radius: 12px; padding: 16px; margin: 16px 0;">
      <h3 style="color: #f59e0b; margin: 0 0 8px 0;">🔔 Re-Apply Reminders</h3>
      ${data.staleCompanies.map((c) => `<p style="color: #cbd5e1; margin: 4px 0;">🏢 ${c} — no response for 2+ weeks</p>`).join('')}
    </div>`
      : '';

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin: 0; padding: 0; background: #0a0f1e; font-family: 'Inter', -apple-system, sans-serif;">
  <div style="max-width: 600px; margin: 0 auto; padding: 32px 20px;">
    
    <div style="text-align: center; margin-bottom: 32px;">
      <h1 style="color: #60a5fa; font-size: 28px; margin: 0;">📊 GetJob</h1>
      <p style="color: #94a3b8; margin: 8px 0 0 0;">Your Daily Report</p>
    </div>

    <div style="background: linear-gradient(135deg, #1a1f36, #111827); border-radius: 16px; padding: 24px; border: 1px solid #1e293b;">
      
      <h2 style="color: #e2e8f0; margin: 0 0 16px 0;">Good morning, ${data.userName}! 👋</h2>
      
      <div style="background: #0f172a; border-radius: 12px; padding: 16px; margin-bottom: 16px;">
        <h3 style="color: #60a5fa; margin: 0 0 12px 0;">📈 Yesterday's Activity</h3>
        <p style="color: #cbd5e1; margin: 4px 0;">📨 ${data.newApplications} new application${data.newApplications !== 1 ? 's' : ''} detected</p>
        <p style="color: #cbd5e1; margin: 4px 0;">❌ ${data.newRejections} rejection${data.newRejections !== 1 ? 's' : ''}</p>
        <p style="color: #cbd5e1; margin: 4px 0;">📞 ${data.newInterviews} interview${data.newInterviews !== 1 ? 's' : ''} scheduled</p>
      </div>

      <div style="background: #0f172a; border-radius: 12px; padding: 16px; margin-bottom: 16px;">
        <h3 style="color: #60a5fa; margin: 0 0 12px 0;">📊 Overall Stats</h3>
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="color: #94a3b8; padding: 4px 0;">Total Applications</td>
            <td style="color: #e2e8f0; text-align: right; font-weight: bold;">${data.totalApplications}</td>
          </tr>
          <tr>
            <td style="color: #94a3b8; padding: 4px 0;">In Process</td>
            <td style="color: #3b82f6; text-align: right; font-weight: bold;">${data.inProcess}</td>
          </tr>
          <tr>
            <td style="color: #94a3b8; padding: 4px 0;">Interviews</td>
            <td style="color: #8b5cf6; text-align: right; font-weight: bold;">${data.interviews}</td>
          </tr>
          <tr>
            <td style="color: #94a3b8; padding: 4px 0;">Rejected</td>
            <td style="color: #ef4444; text-align: right; font-weight: bold;">${data.rejected} (${data.rejectionRate}%)</td>
          </tr>
          <tr>
            <td style="color: #94a3b8; padding: 4px 0;">Ghosted</td>
            <td style="color: #6b7280; text-align: right; font-weight: bold;">${data.ghosted}</td>
          </tr>
        </table>
      </div>

      ${staleSection}

      ${
        data.totalFriends > 1
          ? `
      <div style="background: #1e1b4b; border-radius: 12px; padding: 16px; margin: 16px 0;">
        <h3 style="color: #a78bfa; margin: 0 0 8px 0;">🏆 Leaderboard Position</h3>
        <p style="color: #e2e8f0; font-size: 24px; font-weight: bold; margin: 0;">#${data.leaderboardPosition} of ${data.totalFriends}</p>
      </div>`
          : ''
      }

      <div style="text-align: center; margin-top: 24px;">
        <a href="${process.env.NEXTAUTH_URL || 'https://getjob.vercel.app'}/dashboard"
           style="display: inline-block; background: linear-gradient(135deg, #3b82f6, #8b5cf6); color: white; text-decoration: none; padding: 12px 32px; border-radius: 8px; font-weight: 600; font-size: 16px;">
          View Full Dashboard →
        </a>
      </div>
    </div>

    <p style="color: #475569; text-align: center; font-size: 12px; margin-top: 24px;">
      You're receiving this because you enabled daily digests in GetJob settings.
      <br>
      <a href="${process.env.NEXTAUTH_URL || 'https://getjob.vercel.app'}/settings" style="color: #60a5fa;">Unsubscribe</a>
    </p>
  </div>
</body>
</html>`;
}

/**
 * Build plain text version of the digest
 */
function buildDigestText(data: DailyDigestData): string {
  return `
📊 GetJob — Daily Report

Good morning, ${data.userName}!

📈 Yesterday's Activity:
  • ${data.newApplications} new applications detected
  • ${data.newRejections} rejections
  • ${data.newInterviews} interviews scheduled

📊 Overall Stats:
  • Total Applications: ${data.totalApplications}
  • In Process: ${data.inProcess}
  • Interviews: ${data.interviews}
  • Rejected: ${data.rejected} (${data.rejectionRate}%)
  • Ghosted: ${data.ghosted}

${data.staleCompanies.length > 0 ? `🔔 Re-Apply Reminders:\n${data.staleCompanies.map((c) => `  • ${c} — no response for 2+ weeks`).join('\n')}\n` : ''}
🏆 Leaderboard Position: #${data.leaderboardPosition} of ${data.totalFriends}

→ View Dashboard: ${process.env.NEXTAUTH_URL || 'https://getjob.vercel.app'}/dashboard
`.trim();
}

/**
 * Send daily digest email to a user via Resend
 */
export async function sendDailyDigest(userId: string): Promise<boolean> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || !user.dailyEmailEnabled || !user.email) return false;

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  yesterday.setHours(0, 0, 0, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Get yesterday's stats
  const [newApps, newRejections, newInterviews] = await Promise.all([
    prisma.application.count({
      where: { userId, createdAt: { gte: yesterday, lt: today } },
    }),
    prisma.application.count({
      where: {
        userId,
        status: 'rejected',
        statusUpdatedAt: { gte: yesterday, lt: today },
      },
    }),
    prisma.application.count({
      where: {
        userId,
        status: 'interview',
        statusUpdatedAt: { gte: yesterday, lt: today },
      },
    }),
  ]);

  // Get overall stats
  const stats = await prisma.application.groupBy({
    by: ['status'],
    where: { userId },
    _count: true,
  });

  const statusCounts: Record<string, number> = {};
  let total = 0;
  for (const s of stats) {
    statusCounts[s.status] = s._count;
    total += s._count;
  }

  // Get stale applications (2+ weeks, no update)
  const twoWeeksAgo = new Date();
  twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

  const staleApps = await prisma.application.findMany({
    where: {
      userId,
      status: 'applied',
      appliedAt: { lt: twoWeeksAgo },
      reminderDismissed: false,
      OR: [
        { reminderSnoozedUntil: null },
        { reminderSnoozedUntil: { lt: new Date() } },
      ],
    },
    select: { companyName: true },
    take: 5,
  });

  // Get leaderboard position
  const allUsers = await prisma.user.findMany({
    where: { leaderboardOptIn: true },
    select: { id: true, _count: { select: { applications: true } } },
    orderBy: { applications: { _count: 'desc' } },
  });

  const position = allUsers.findIndex((u) => u.id === userId) + 1;

  const digestData: DailyDigestData = {
    userName: user.name || 'there',
    newApplications: newApps,
    newRejections,
    newInterviews,
    totalApplications: total,
    inProcess: statusCounts['in_process'] || 0,
    interviews: statusCounts['interview'] || 0,
    rejected: statusCounts['rejected'] || 0,
    ghosted: statusCounts['ghosted'] || 0,
    rejectionRate: total > 0 ? Math.round(((statusCounts['rejected'] || 0) / total) * 100) : 0,
    staleCompanies: staleApps.map((a) => a.companyName),
    leaderboardPosition: position || 1,
    totalFriends: allUsers.length,
  };

  // Send via Resend
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM_EMAIL || 'GetJob <noreply@getjob.dev>',
        to: user.email,
        subject: `📊 GetJob Daily Report — ${newApps} new apps, ${newRejections} rejections`,
        html: buildDigestHtml(digestData),
        text: buildDigestText(digestData),
      }),
    });

    const delivered = response.ok;

    // Log notification
    await prisma.notificationLog.create({
      data: {
        userId,
        type: 'email',
        subject: `Daily Digest — ${newApps} new, ${newRejections} rejected`,
        delivered,
      },
    });

    return delivered;
  } catch (error) {
    console.error('Error sending digest email:', error);
    return false;
  }
}

// ─── Web Push Notifications ──────────────────────────────────────────────────

/**
 * Send a web push notification to a user
 */
export async function sendPushNotification(
  userId: string,
  title: string,
  body: string,
  url?: string
): Promise<boolean> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user?.pushSubscription) return false;

  try {
    const webpush = await import('web-push');

    webpush.setVapidDetails(
      `mailto:${process.env.VAPID_EMAIL || 'admin@getjob.dev'}`,
      process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
      process.env.VAPID_PRIVATE_KEY!
    );

    const subscription = JSON.parse(user.pushSubscription);

    await webpush.sendNotification(
      subscription,
      JSON.stringify({
        title,
        body,
        icon: '/icon-192.png',
        badge: '/badge-72.png',
        url: url || '/dashboard',
        timestamp: Date.now(),
      })
    );

    await prisma.notificationLog.create({
      data: {
        userId,
        type: 'push',
        subject: title,
        delivered: true,
      },
    });

    return true;
  } catch (error) {
    console.error('Push notification error:', error);
    return false;
  }
}

// ─── Reminder Helpers ────────────────────────────────────────────────────────

/**
 * Get stale applications that need re-apply reminders
 */
export async function getStaleApplications(userId: string) {
  const twoWeeksAgo = new Date();
  twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

  return prisma.application.findMany({
    where: {
      userId,
      status: 'applied',
      appliedAt: { lt: twoWeeksAgo },
      reminderDismissed: false,
      OR: [
        { reminderSnoozedUntil: null },
        { reminderSnoozedUntil: { lt: new Date() } },
      ],
    },
    orderBy: { appliedAt: 'asc' },
  });
}
