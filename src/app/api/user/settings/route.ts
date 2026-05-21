import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { dailyEmailEnabled, notifyTime, leaderboardOptIn, theme } = await req.json();

    const dataToUpdate: any = {};
    if (typeof dailyEmailEnabled === 'boolean') dataToUpdate.dailyEmailEnabled = dailyEmailEnabled;
    if (typeof notifyTime === 'string') dataToUpdate.notifyTime = notifyTime;
    if (typeof leaderboardOptIn === 'boolean') dataToUpdate.leaderboardOptIn = leaderboardOptIn;
    if (typeof theme === 'string') dataToUpdate.theme = theme;

    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: dataToUpdate,
    });

    return NextResponse.json({
      success: true,
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        dailyEmailEnabled: updatedUser.dailyEmailEnabled,
        notifyTime: updatedUser.notifyTime,
        leaderboardOptIn: updatedUser.leaderboardOptIn,
        theme: updatedUser.theme,
      },
    });
  } catch (error: any) {
    console.error('Update user settings error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
