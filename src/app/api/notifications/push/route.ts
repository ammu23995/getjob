import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

// POST /api/notifications/push - Save subscription
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { subscription } = await req.json();
    if (!subscription) {
      return NextResponse.json({ error: 'Subscription data is required' }, { status: 400 });
    }

    // Save/update the subscription string in user record
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        pushSubscription: typeof subscription === 'string' ? subscription : JSON.stringify(subscription),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Save push subscription error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// DELETE /api/notifications/push - Delete subscription (unsubscribe)
export async function DELETE() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        pushSubscription: null,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Delete push subscription error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
