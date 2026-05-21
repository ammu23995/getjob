import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { classifyCompany } from '@/lib/companies';

// GET: Fetch all applications for the user
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const applications = await prisma.application.findMany({
      where: { userId: session.user.id },
      orderBy: { appliedAt: 'desc' },
    });
    return NextResponse.json(applications);
  } catch (error: any) {
    console.error('Failed to fetch applications:', error);
    return NextResponse.json({ error: 'Failed to fetch applications' }, { status: 500 });
  }
}

// POST: Manually create a new application
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { companyName, jobTitle, status, appliedAt, notes } = body;

    if (!companyName) {
      return NextResponse.json({ error: 'Company Name is required' }, { status: 400 });
    }

    // Classify company for industry
    const classification = classifyCompany(companyName);

    // Upsert company in global Company database if it doesn't exist
    try {
      await prisma.company.upsert({
        where: { name: companyName.toLowerCase().trim() },
        update: {},
        create: {
          name: companyName.toLowerCase().trim(),
          industry: classification.industry,
          careersUrl: classification.careersUrl || null,
        },
      });
    } catch (upsertErr) {
      // Ignore potential unique key collisions on race conditions
      console.warn('Company upsert conflict/skipped:', upsertErr);
    }

    const application = await prisma.application.create({
      data: {
        userId: session.user.id,
        companyName: companyName.trim(),
        jobTitle: jobTitle?.trim() || 'Software Engineer',
        status: status || 'applied',
        industry: classification.industry,
        notes: notes || '',
        appliedAt: appliedAt ? new Date(appliedAt) : new Date(),
        manualOverride: true,
        statusUpdatedAt: new Date(),
      },
    });

    return NextResponse.json(application, { status: 201 });
  } catch (error: any) {
    console.error('Failed to create application:', error);
    return NextResponse.json({ error: 'Failed to create application' }, { status: 500 });
  }
}

// PATCH: Update an application
export async function PATCH(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { id, companyName, jobTitle, status, appliedAt, notes, industry } = body;

    if (!id) {
      return NextResponse.json({ error: 'Application ID is required' }, { status: 400 });
    }

    // Verify ownership
    const existing = await prisma.application.findUnique({
      where: { id },
    });

    if (!existing || existing.userId !== session.user.id) {
      return NextResponse.json({ error: 'Application not found or unauthorized' }, { status: 404 });
    }

    // Prepare update data
    const updateData: any = {
      manualOverride: true,
      statusUpdatedAt: new Date(),
    };

    if (companyName !== undefined) updateData.companyName = companyName.trim();
    if (jobTitle !== undefined) updateData.jobTitle = jobTitle?.trim();
    if (status !== undefined) updateData.status = status;
    if (appliedAt !== undefined) updateData.appliedAt = new Date(appliedAt);
    if (notes !== undefined) updateData.notes = notes;
    if (industry !== undefined) updateData.industry = industry;

    const updated = await prisma.application.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    console.error('Failed to update application:', error);
    return NextResponse.json({ error: 'Failed to update application' }, { status: 500 });
  }
}

// DELETE: Remove an application
export async function DELETE(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Application ID is required' }, { status: 400 });
    }

    // Verify ownership
    const existing = await prisma.application.findUnique({
      where: { id },
    });

    if (!existing || existing.userId !== session.user.id) {
      return NextResponse.json({ error: 'Application not found or unauthorized' }, { status: 404 });
    }

    await prisma.application.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: 'Application deleted successfully' });
  } catch (error: any) {
    console.error('Failed to delete application:', error);
    return NextResponse.json({ error: 'Failed to delete application' }, { status: 500 });
  }
}
