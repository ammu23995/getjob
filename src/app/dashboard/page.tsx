import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { redirect } from 'next/navigation';
import Navbar from '@/components/Navbar';
import DashboardContent from '@/components/DashboardContent';

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect('/');
  }

  const userId = session.user.id;

  // 1. Fetch user settings
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, lastSyncAt: true, leaderboardOptIn: true },
  });

  if (!user) {
    redirect('/');
  }

  // 2. Fetch all applications
  const applications = await prisma.application.findMany({
    where: { userId },
    orderBy: { appliedAt: 'desc' },
  });

  // 3. Stats calculation
  const statsGroup = await prisma.application.groupBy({
    by: ['status'],
    where: { userId },
    _count: true,
  });

  const stats = {
    applied: 0,
    in_process: 0,
    interview: 0,
    rejected: 0,
    offer: 0,
    ghosted: 0,
  };

  statsGroup.forEach((g) => {
    if (g.status in stats) {
      stats[g.status as keyof typeof stats] = g._count;
    }
  });

  // 4. Industry stats calculation
  const industryStats = await prisma.application.groupBy({
    by: ['industry'],
    where: { userId },
    _count: true,
  });

  // 5. Reminders: stale applications (applied status, older than 2 weeks, not dismissed, not snoozed)
  const twoWeeksAgo = new Date();
  twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
  
  const reminders = await prisma.application.findMany({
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
    select: {
      id: true,
      companyName: true,
      jobTitle: true,
      appliedAt: true,
    },
  });

  // 6. Recent activity (latest email logs)
  const recentActivity = await prisma.emailLog.findMany({
    where: { application: { userId } },
    orderBy: { receivedAt: 'desc' },
    take: 5,
    include: {
      application: {
        select: {
          companyName: true,
        },
      },
    },
  });

  // 7. Leaderboard (rank user among other opted-in users)
  const leaderboard = await prisma.user.findMany({
    where: { leaderboardOptIn: true },
    select: {
      id: true,
      name: true,
      image: true,
      _count: {
        select: { applications: true },
      },
    },
  });

  // Convert Date objects to ISO strings for client compatibility
  const serializedUser = {
    ...user,
    lastSyncAt: user.lastSyncAt ? user.lastSyncAt.toISOString() : null,
  };

  const serializedApplications = applications.map((app) => ({
    ...app,
    appliedAt: app.appliedAt.toISOString(),
    statusUpdatedAt: app.statusUpdatedAt.toISOString(),
    reminderSnoozedUntil: app.reminderSnoozedUntil ? app.reminderSnoozedUntil.toISOString() : null,
    createdAt: app.createdAt.toISOString(),
  }));

  const serializedReminders = reminders.map((rem) => ({
    ...rem,
    appliedAt: rem.appliedAt.toISOString(),
  }));

  const serializedRecentActivity = recentActivity.map((log) => ({
    ...log,
    receivedAt: log.receivedAt.toISOString(),
  }));

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1, paddingBottom: '3rem' }}>
        <DashboardContent
          user={serializedUser}
          applications={serializedApplications}
          reminders={serializedReminders}
          recentActivity={serializedRecentActivity}
          leaderboard={leaderboard}
          industryStats={industryStats}
          stats={stats}
        />
      </main>
    </div>
  );
}
