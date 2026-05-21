import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { applicationId, action } = await req.json();

    const application = await prisma.application.findUnique({
      where: { id: applicationId },
    });

    if (!application || application.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (action === 'dismiss') {
      await prisma.application.update({
        where: { id: applicationId },
        data: { reminderDismissed: true },
      });
    } else if (action === 'snooze') {
      const nextWeek = new Date();
      nextWeek.setDate(nextWeek.getDate() + 7);
      await prisma.application.update({
        where: { id: applicationId },
        data: { reminderSnoozedUntil: nextWeek },
      });
    } else if (action === 'ghost') {
      await prisma.application.update({
        where: { id: applicationId },
        data: { status: 'ghosted', statusUpdatedAt: new Date() },
      });
    } else {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Reminder action error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
