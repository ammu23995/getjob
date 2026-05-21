import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { redirect } from 'next/navigation';
import Navbar from '@/components/Navbar';
import ApplicationsContent from '@/components/ApplicationsContent';

export default async function ApplicationsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect('/');
  }

  const userId = session.user.id;

  // Fetch all applications for the user
  const applications = await prisma.application.findMany({
    where: { userId },
    orderBy: { appliedAt: 'desc' },
  });

  // Serialize dates for client components
  const serializedApplications = applications.map((app) => ({
    ...app,
    appliedAt: app.appliedAt.toISOString(),
    statusUpdatedAt: app.statusUpdatedAt.toISOString(),
    reminderSnoozedUntil: app.reminderSnoozedUntil ? app.reminderSnoozedUntil.toISOString() : null,
    createdAt: app.createdAt.toISOString(),
  }));

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1, paddingBottom: '3rem' }}>
        <ApplicationsContent initialApplications={serializedApplications} />
      </main>
    </div>
  );
}
