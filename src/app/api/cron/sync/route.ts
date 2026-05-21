import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { incrementalSync } from '@/lib/gmail';

export async function GET(req: Request) {
  return handleSync(req);
}

export async function POST(req: Request) {
  return handleSync(req);
}

async function handleSync(req: Request) {
  // 1. Authorization check
  const authHeader = req.headers.get('Authorization');
  const { searchParams } = new URL(req.url);
  const secret = searchParams.get('secret');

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
    // 2. Fetch all users who have a google refresh token
    const users = await prisma.user.findMany({
      where: {
        googleRefreshToken: { not: null },
      },
      select: {
        id: true,
        email: true,
      },
    });

    const syncResults = [];

    // 3. Process each user sequentially to avoid overwhelming resources/incurring rate limits
    for (const user of users) {
      const syncLog = await prisma.syncLog.create({
        data: {
          userId: user.id,
          triggerType: 'cron',
          syncStartedAt: new Date(),
        },
      });

      try {
        console.log(`Starting background sync for user: ${user.email}`);
        const result = await incrementalSync(user.id);

        // Update sync log with success
        await prisma.syncLog.update({
          where: { id: syncLog.id },
          data: {
            syncCompletedAt: new Date(),
            emailsProcessed: result.emailsProcessed,
            newApplicationsFound: result.newApplicationsFound,
          },
        });

        syncResults.push({
          email: user.email,
          status: 'success',
          ...result,
        });
      } catch (userError: any) {
        console.error(`Sync failed for user ${user.email}:`, userError);
        
        // Log sync failure
        await prisma.syncLog.update({
          where: { id: syncLog.id },
          data: {
            syncCompletedAt: new Date(),
            emailsProcessed: 0,
            newApplicationsFound: 0,
          },
        });

        syncResults.push({
          email: user.email,
          status: 'failed',
          error: userError.message || 'Unknown error',
        });
      }
    }

    return NextResponse.json({
      success: true,
      processedUsersCount: users.length,
      results: syncResults,
    });
  } catch (error: any) {
    console.error('Global background cron sync error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
