import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { redirect } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { Building2, Layers, Briefcase, ChevronRight, ExternalLink } from 'lucide-react';
import { INDUSTRY_LABELS, Industry } from '@/lib/companies';

interface CompanyGroup {
  name: string;
  normalizedName: string;
  count: number;
  statuses: Record<string, number>;
}

export default async function CompaniesPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect('/');
  }

  const userId = session.user.id;

  // Fetch all applications
  const applications = await prisma.application.findMany({
    where: { userId },
    select: {
      companyName: true,
      status: true,
      industry: true,
    },
  });

  // Group applications by industry, then by company name
  const groupedData: Record<string, Record<string, CompanyGroup>> = {};

  // Initialize industries
  Object.keys(INDUSTRY_LABELS).forEach((ind) => {
    groupedData[ind] = {};
  });

  // Process applications in-memory
  applications.forEach((app) => {
    const ind = app.industry || 'other';
    const rawName = app.companyName;
    const normName = rawName.toLowerCase().trim();

    if (!groupedData[ind]) {
      groupedData[ind] = {};
    }

    if (!groupedData[ind][normName]) {
      groupedData[ind][normName] = {
        name: rawName,
        normalizedName: normName,
        count: 0,
        statuses: {
          applied: 0,
          in_process: 0,
          interview: 0,
          rejected: 0,
          offer: 0,
          ghosted: 0,
        },
      };
    }

    groupedData[ind][normName].count += 1;
    if (app.status in groupedData[ind][normName].statuses) {
      groupedData[ind][normName].statuses[app.status] += 1;
    }
  });

  // Convert objects to sorted arrays
  const industrySections = Object.entries(groupedData)
    .map(([industryKey, companyMap]) => {
      const companiesList = Object.values(companyMap).sort((a, b) => b.count - a.count);
      const totalAppsInIndustry = companiesList.reduce((acc, curr) => acc + curr.count, 0);
      
      return {
        key: industryKey as Industry,
        label: INDUSTRY_LABELS[industryKey as Industry] || industryKey,
        companies: companiesList,
        totalApps: totalAppsInIndustry,
      };
    })
    // Only show industries with applications OR show all? Let's show industries that have at least 1 application first, and empty ones at the bottom, or just filter out empty ones to keep UI clean.
    .filter((sec) => sec.totalApps > 0)
    .sort((a, b) => b.totalApps - a.totalApps);

  const getStatusSummaryText = (statuses: Record<string, number>) => {
    const parts: string[] = [];
    if (statuses.offer > 0) parts.push(`${statuses.offer} Offer${statuses.offer > 1 ? 's' : ''}`);
    if (statuses.interview > 0) parts.push(`${statuses.interview} Interview${statuses.interview > 1 ? 's' : ''}`);
    if (statuses.in_process > 0) parts.push(`${statuses.in_process} In Process`);
    if (statuses.applied > 0) parts.push(`${statuses.applied} Applied`);
    if (statuses.ghosted > 0) parts.push(`${statuses.ghosted} Ghosted`);
    if (statuses.rejected > 0) parts.push(`${statuses.rejected} Rejected`);
    return parts.join(', ');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1, paddingBottom: '3rem' }}>
        <div className="container py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-black text-primary">Companies</h1>
            <p className="text-sm text-secondary mt-1">
              Your applications organized by company and industry category.
            </p>
          </div>

          {industrySections.length === 0 ? (
            <div className="card p-12 text-center text-secondary">
              <Building2 size={40} className="mx-auto text-muted mb-4" />
              <h3 className="text-lg font-semibold text-primary mb-1">No companies tracked yet</h3>
              <p className="text-sm text-muted mb-6">
                Your companies will automatically appear here once you scan your Gmail or add applications.
              </p>
              <Link href="/dashboard" className="btn btn-primary btn-sm inline-flex items-center gap-1">
                Go to Dashboard to Scan
                <ChevronRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {industrySections.map((sec) => (
                <div key={sec.key} className="card glass-strong flex flex-col">
                  {/* Industry Card Header */}
                  <div
                    className="card-header border-bottom pb-3 flex justify-between items-center"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <span className="card-title flex items-center gap-2">
                      <Layers size={18} className="text-accent" />
                      {sec.label}
                    </span>
                    <span
                      className="badge badge-applied text-xs"
                      style={{ padding: '4px 10px', borderRadius: '4px' }}
                    >
                      {sec.totalApps} application{sec.totalApps > 1 ? 's' : ''}
                    </span>
                  </div>

                  {/* Company items list */}
                  <div className="card-body mt-4 flex-1 flex flex-col gap-3">
                    {sec.companies.map((comp) => {
                      const hasActiveInterviewOrOffer = comp.statuses.interview > 0 || comp.statuses.offer > 0;
                      return (
                        <Link
                          key={comp.normalizedName}
                          href={`/companies/${comp.normalizedName}`}
                          className="flex items-center justify-between p-3 rounded-md border hover:bg-hover hover:border-accent transition-fast"
                          style={{
                            background: 'var(--bg-tertiary)',
                            borderColor: hasActiveInterviewOrOffer ? 'var(--border-accent)' : 'var(--border)',
                          }}
                        >
                          <div className="flex flex-col gap-1">
                            <span className="font-bold text-primary flex items-center gap-1.5">
                              {comp.name}
                              <ExternalLink size={12} className="text-muted" />
                            </span>
                            <span className="text-xs text-muted">
                              {getStatusSummaryText(comp.statuses)}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            {comp.statuses.offer > 0 && (
                              <span className="badge badge-offer text-xs">Offer</span>
                            )}
                            {comp.statuses.interview > 0 && (
                              <span className="badge badge-interview text-xs badge-pulse">Interview</span>
                            )}
                            <span
                              className="text-xs font-bold px-2 py-1 rounded"
                              style={{
                                background: 'var(--bg-primary)',
                                border: '1px solid var(--border)',
                                color: 'var(--text-secondary)',
                              }}
                            >
                              {comp.count} app{comp.count > 1 ? 's' : ''}
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
