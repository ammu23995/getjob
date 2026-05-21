import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { redirect } from 'next/navigation';
import Navbar from '@/components/Navbar';
import SettingsContent from '@/components/SettingsContent';

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect('/');
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      name: true,
      dailyEmailEnabled: true,
      notifyTime: true,
      leaderboardOptIn: true,
      theme: true,
      pushSubscription: true,
    },
  });

  if (!user) {
    redirect('/');
  }

  const serializedUser = {
    ...user,
    hasPushSubscription: !!user.pushSubscription,
    pushSubscription: undefined, // Don't leak raw subscription credentials unnecessarily
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1, paddingBottom: '3rem' }}>
        <SettingsContent user={serializedUser} />
      </main>
    </div>
  );
}
