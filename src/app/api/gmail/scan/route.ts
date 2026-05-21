import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { scanGmailPage } from '@/lib/gmail';

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const pageToken = body.pageToken || undefined;
    
    const result = await scanGmailPage(session.user.id, pageToken);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Gmail page scan error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
