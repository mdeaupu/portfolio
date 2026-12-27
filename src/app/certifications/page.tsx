import { Metadata } from "next";
import { Award } from "lucide-react";
import { PageHeader } from "@/components/features/page-header";
import { CertificationFilters } from "@/components/features/certification-filters";
import { CTABanner } from "@/components/features/cta-banner";
import { prisma } from "@/lib/prisma";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Certifications",
  description: "A collection of verified learning paths and certifications that reflect my continuous learning and skill development.",
  alternates: {
    canonical: "/certifications",
  },
  openGraph: {
    title: "Certifications | Dezan.dev",
    description: "A collection of verified learning paths and certifications that reflect my continuous learning and skill development.",
    url: "/certifications",
  },
};

export default async function CertificationsPage() {
  const certifications = await prisma.certification.findMany({
    orderBy: [
      { sortOrder: "asc" },
      { issueDate: "desc" },
    ],
  });

  // Calculate stats - only if there are certifications
  const stats = certifications.length > 0 ? {
    total: certifications.length,
    issuers: new Set(certifications.map((c) => c.issuingOrg)).size,
    latestYear: Math.max(...certifications.map((c) => c.issueDate.getFullYear())),
  } : null;

  // Decorative illustration
  const decorativeElement = (
    <div className="flex items-center gap-4 opacity-90">
      <div className="relative">
        <Award className="h-24 w-24 text-foreground-muted" strokeWidth={1.5} />
      </div>
      <div className="relative">
        <div className="w-32 h-20 rounded-lg border-2 border-foreground-muted flex items-center justify-center">
          <Award className="h-12 w-12 text-foreground-muted" strokeWidth={1.5} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="container mx-auto px-6 py-12 max-w-7xl">
      <PageHeader
        badge={{ icon: Award, label: "Certifications" }}
        title="My Certifications."
        description="A collection of verified learning paths and certifications that reflect my continuous learning and skill development."
        decorativeElement={decorativeElement}
      />

      {/* Stats strip - only show if there are certifications */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
          <div className="bg-surface border border-border rounded-2xl p-6 text-center">
            <p className="text-3xl font-bold text-foreground mb-1">{stats.total}</p>
            <p className="text-sm text-foreground-secondary">
              {stats.total === 1 ? "Certification" : "Certifications"}
            </p>
          </div>
          <div className="bg-surface border border-border rounded-2xl p-6 text-center">
            <p className="text-3xl font-bold text-foreground mb-1">{stats.issuers}</p>
            <p className="text-sm text-foreground-secondary">
              {stats.issuers === 1 ? "Issuing Organization" : "Issuing Organizations"}
            </p>
          </div>
          <div className="bg-surface border border-border rounded-2xl p-6 text-center">
            <p className="text-3xl font-bold text-foreground mb-1">{stats.latestYear}</p>
            <p className="text-sm text-foreground-secondary">Latest Year</p>
          </div>
        </div>
      )}

      {certifications.length === 0 ? (
        // Empty state
        <div className="text-center py-16">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-surface-muted mb-6">
            <Award className="h-10 w-10 text-foreground-muted" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-3">
            No Certifications Yet
          </h2>
          <p className="text-foreground-secondary mb-8 max-w-md mx-auto">
            Certifications and learning achievements will appear here once they are added.
          </p>
        </div>
      ) : (
        <CertificationFilters certifications={certifications} />
      )}

      {/* CTA Banner */}
      <div className="mt-12">
        <CTABanner
          title="Explore My Work"
          description="See how I apply these skills in real projects and solutions."
          primaryAction={{ label: "View Projects", href: "/projects" }}
          secondaryAction={{ label: "About Me", href: "/about" }}
        />
      </div>
    </div>
  );
}
