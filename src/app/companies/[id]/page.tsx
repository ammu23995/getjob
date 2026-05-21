import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { redirect } from 'next/navigation';
import Navbar from '@/components/Navbar';
import CompanyDetailContent from '@/components/CompanyDetailContent';
import { classifyCompany } from '@/lib/companies';

export default async function CompanyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect('/');
  }

  const { id: rawId } = await params;
  const normalizedId = rawId.toLowerCase().trim();
  const userId = session.user.id;

  // 1. Fetch company record from global Company database
  let company = await prisma.company.findUnique({
    where: { name: normalizedId },
  });

  // If company doesn't exist in global list, create a basic record
  if (!company) {
    const classification = classifyCompany(normalizedId);
    try {
      company = await prisma.company.create({
        data: {
          name: normalizedId,
          industry: classification.industry,
          careersUrl: classification.careersUrl || null,
        },
      });
    } catch (err) {
      console.error('Failed to create company record on-the-fly:', err);
      // Fallback object if write fails (e.g. key constraint racing)
      company = {
        id: 'fallback',
        name: normalizedId,
        domain: null,
        industry: classification.industry,
        logoUrl: null,
        careersUrl: classification.careersUrl || null,
      };
    }
  }

  // 2. Fetch all applications for this user at this company
  // We match companyName case-insensitively or by exact name
  const applications = await prisma.application.findMany({
    where: {
      userId,
      companyName: {
        equals: company.name,
        mode: 'insensitive',
      },
    },
    include: {
      emailLogs: {
        orderBy: { receivedAt: 'desc' },
      },
    },
    orderBy: { appliedAt: 'desc' },
  });

  // Serialize date objects for client components
  const serializedApplications = applications.map((app) => ({
    ...app,
    appliedAt: app.appliedAt.toISOString(),
    statusUpdatedAt: app.statusUpdatedAt.toISOString(),
    reminderSnoozedUntil: app.reminderSnoozedUntil ? app.reminderSnoozedUntil.toISOString() : null,
    createdAt: app.createdAt.toISOString(),
    emailLogs: app.emailLogs.map((log) => ({
      ...log,
      receivedAt: log.receivedAt.toISOString(),
    })),
  }));

  // Capitalize name for presentation
  const displayName = company.name.charAt(0).toUpperCase() + company.name.slice(1);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1, paddingBottom: '3rem' }}>
        <CompanyDetailContent
          company={{
            ...company,
            displayName,
          }}
          applications={serializedApplications}
        />
      </main>
    </div>
  );
}
