import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { sendDailyDigest } from '@/lib/notifications';

export async function GET(req: Request) {
  return handleNotify(req);
}

export async function POST(req: Request) {
  return handleNotify(req);
}

async function handleNotify(req: Request) {
  // 1. Authorization check
  const authHeader = req.headers.get('Authorization');
  const { searchParams } = new URL(req.url);
  const secret = searchParams.get('secret');
  const testUserId = searchParams.get('userId');

  const expectedSecret = process.env.CRON_SECRET;
  if (!expectedSecret) {
    console.error('CRON_SECRET is not configured in environment variables');
    return NextResponse.json({ error: 'Configuration Error' }, { status: 500 });
  }

  const isAuthHeaderValid = authHeader === `Bearer ${expectedSecret}`;
  const isQuerySecretValid = secret === expectedSecret;

  if (!isAuthHeaderValid && !isQuerySecretValid) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // If a specific user ID is passed for testing, send only to them immediately
    if (testUserId) {
      console.log(`Sending test daily digest to user: ${testUserId}`);
      const success = await sendDailyDigest(testUserId);
      return NextResponse.json({
        success,
        message: success ? 'Test digest email sent successfully' : 'Failed to send test digest email',
      });
    }

    // Get current hour in UTC (e.g. "08")
    const currentHour = new Date().getUTCHours().toString().padStart(2, '0');
    
    // Find all users who want email notifications and whose notifyTime matches the current hour
    const users = await prisma.user.findMany({
      where: {
        dailyEmailEnabled: true,
        notifyTime: {
          startsWith: currentHour + ':', // e.g. "08:" matches "08:00", "08:30"
        },
      },
      select: {
        id: true,
        email: true,
        notifyTime: true,
      },
    });

    console.log(`Found ${users.length} users with daily digests scheduled for ${currentHour}:00 UTC`);

    const results = [];
    for (const user of users) {
      try {
        console.log(`Sending daily digest to ${user.email}`);
        const success = await sendDailyDigest(user.id);
        results.push({
          email: user.email,
          status: success ? 'sent' : 'failed',
        });
      } catch (err: any) {
        console.error(`Failed to send daily digest to ${user.email}:`, err);
        results.push({
          email: user.email,
          status: 'error',
          error: err.message || 'Unknown error',
        });
      }
    }

    return NextResponse.json({
      success: true,
      hourChecked: currentHour,
      processedUsersCount: users.length,
      results,
    });
  } catch (error: any) {
    console.error('Daily notify cron error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
