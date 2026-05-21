import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { redirect } from 'next/navigation';
import Navbar from '@/components/Navbar';
import AnalyticsContent from '@/components/AnalyticsContent';
import { INDUSTRY_LABELS, Industry } from '@/lib/companies';

export default async function AnalyticsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect('/');
  }

  const userId = session.user.id;

  // Fetch all applications for calculation
  const applications = await prisma.application.findMany({
    where: { userId },
    include: {
      emailLogs: {
        orderBy: { receivedAt: 'asc' },
      },
    },
  });

  // 1. Calculate General Status Counts
  const totalApps = applications.length;
  const statusCounts = {
    applied: 0,
    in_process: 0,
    interview: 0,
    rejected: 0,
    offer: 0,
    ghosted: 0,
  };

  applications.forEach((app) => {
    if (app.status in statusCounts) {
      statusCounts[app.status as keyof typeof statusCounts]++;
    }
  });

  // 2. Funnel Calculations
  // Funnel: Applied -> Responded -> Interview -> Offer
  const respondedApps = applications.filter((app) => {
    // If it has any emails or is not in 'applied' status, it got a response
    return app.emailLogs.length > 0 || app.status !== 'applied';
  });

  const interviewApps = applications.filter((app) => {
    // Has ever reached interview state or has an interview email
    const hasInterviewStatus = app.status === 'interview' || app.status === 'offer';
    const hasInterviewEmail = app.emailLogs.some((log) => log.detectedStatus === 'interview' || log.detectedStatus === 'offer');
    return hasInterviewStatus || hasInterviewEmail;
  });

  const offerApps = applications.filter((app) => {
    return app.status === 'offer' || app.emailLogs.some((log) => log.detectedStatus === 'offer');
  });

  const funnelData = [
    { name: 'Applied', count: totalApps, percentage: totalApps > 0 ? 100 : 0 },
    { name: 'Responded', count: respondedApps.length, percentage: totalApps > 0 ? Math.round((respondedApps.length / totalApps) * 100) : 0 },
    { name: 'Interviews', count: interviewApps.length, percentage: totalApps > 0 ? Math.round((interviewApps.length / totalApps) * 100) : 0 },
    { name: 'Offers', count: offerApps.length, percentage: totalApps > 0 ? Math.round((offerApps.length / totalApps) * 100) : 0 },
  ];

  // 3. Response Time Calculations (in Days)
  const responseTimes: number[] = [];
  const industryResponseTimes: Record<string, number[]> = {};
  const companyResponseTimes: Record<string, number[]> = {};

  applications.forEach((app) => {
    let responseTimeMs = 0;

    // Get earliest response email
    const firstResponse = app.emailLogs[0]; // ordered asc in sub-queries? wait, it was fetched, let's sort it here to be safe
    const sortedEmails = [...app.emailLogs].sort(
      (a, b) => new Date(a.receivedAt).getTime() - new Date(b.receivedAt).getTime()
    );
    const earliestEmail = sortedEmails[0];

    if (earliestEmail) {
      responseTimeMs = new Date(earliestEmail.receivedAt).getTime() - new Date(app.appliedAt).getTime();
    } else if (app.status !== 'applied' && new Date(app.statusUpdatedAt).getTime() > new Date(app.appliedAt).getTime()) {
      responseTimeMs = new Date(app.statusUpdatedAt).getTime() - new Date(app.appliedAt).getTime();
    }

    // Only count if it's positive (avoid sync anomalies)
    if (responseTimeMs > 0) {
      const responseTimeDays = responseTimeMs / (1000 * 60 * 60 * 24);
      responseTimes.push(responseTimeDays);

      // Industry grouping
      const ind = app.industry || 'other';
      if (!industryResponseTimes[ind]) industryResponseTimes[ind] = [];
      industryResponseTimes[ind].push(responseTimeDays);

      // Company grouping
      const comp = app.companyName.trim();
      if (!companyResponseTimes[comp]) companyResponseTimes[comp] = [];
      companyResponseTimes[comp].push(responseTimeDays);
    }
  });

  // Calculate averages
  const avgResponseTimeGlobal = responseTimes.length > 0
    ? parseFloat((responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length).toFixed(1))
    : null;

  const avgResponseTimeByIndustry = Object.entries(industryResponseTimes).map(([indKey, times]) => ({
    industry: indKey,
    label: INDUSTRY_LABELS[indKey as Industry] || indKey,
    avgDays: parseFloat((times.reduce((a, b) => a + b, 0) / times.length).toFixed(1)),
    count: times.length,
  })).sort((a, b) => a.avgDays - b.avgDays); // fastest first

  const avgResponseTimeByCompany = Object.entries(companyResponseTimes).map(([company, times]) => ({
    company,
    avgDays: parseFloat((times.reduce((a, b) => a + b, 0) / times.length).toFixed(1)),
    count: times.length,
  }))
    .filter((c) => c.count >= 1) // companies with at least 1 response
    .sort((a, b) => a.avgDays - b.avgDays); // fastest first

  // 4. Industry volume breakdown
  const industryCounts: Record<string, number> = {};
  applications.forEach((app) => {
    const ind = app.industry || 'other';
    industryCounts[ind] = (industryCounts[ind] || 0) + 1;
  });

  const industryData = Object.entries(industryCounts).map(([indKey, count]) => ({
    name: INDUSTRY_LABELS[indKey as Industry] || indKey,
    value: count,
  })).sort((a, b) => b.value - a.value);

  // Serialize page payload
  const serializedAnalytics = {
    totalApps,
    statusCounts,
    funnelData,
    avgResponseTimeGlobal,
    avgResponseTimeByIndustry,
    avgResponseTimeByCompany: avgResponseTimeByCompany.slice(0, 10), // Top 10 companies
    industryData,
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1, paddingBottom: '3rem' }}>
        <AnalyticsContent data={serializedAnalytics} />
      </main>
    </div>
  );
}
