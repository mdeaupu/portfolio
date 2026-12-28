import { Metadata } from "next";
import { Briefcase, Code, Users, BookOpen } from "lucide-react";
import { PageHeader } from "@/components/features/page-header";
import { ExperienceFilters } from "@/components/features/experience-filters";
import { AvatarFrame } from "@/components/ui/avatar-frame";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Experience",
  description: "A journey of learning, building, and contributing — from academic projects, organization, to real-world development.",
  alternates: {
    canonical: "/experience",
  },
  openGraph: {
    title: "Experience | Dezan.dev",
    description: "A journey of learning, building, and contributing — from academic projects, organization, to real-world development.",
    url: "/experience",
  },
};

export default async function ExperiencePage() {
  // Parallel queries
  const [profile, experiences, projectCount] = await Promise.all([
    prisma.profile.findFirst({
      select: { name: true, avatarUrl: true },
    }),
    prisma.experience.findMany({
      orderBy: [
        { isCurrent: "desc" },
        { sortOrder: "asc" },
        { startDate: "desc" },
      ],
    }),
    prisma.project.count({
      where: { isPublished: true },
    }),
  ]);

  if (!profile) {
    return <div>Profile not found</div>;
  }

  // Calculate stats
  const currentExperiences = experiences.filter((e) => e.isCurrent).length;

  // Decorative illustration
  const decorativeElement = (
    <div className="flex items-center gap-4 opacity-90">
      <div className="relative">
        <BookOpen className="h-20 w-20 text-foreground-muted" strokeWidth={1.5} />
      </div>
      <div className="relative">
        <Code className="h-24 w-24 text-foreground-muted" strokeWidth={1.5} />
      </div>
      <div className="relative">
        <Users className="h-16 w-16 text-foreground-muted" strokeWidth={1.5} />
      </div>
    </div>
  );

  return (
    <div className="container mx-auto px-6 py-12 max-w-7xl">
      <PageHeader
        badge={{ icon: Briefcase, label: "Experience" }}
        title="My Experience."
        description="A journey of learning, building, and contributing — from academic projects, organization, to real-world development."
        decorativeElement={decorativeElement}
      />

      <div className="mb-6 flex justify-end">
        <Link
          href="/resume"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors hover:text-accent/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
        >
          View print-ready Resume <span aria-hidden="true">→</span>
        </Link>
      </div>

      {experiences.length === 0 ? (
        // Empty state
        <div className="text-center py-16">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-surface-muted mb-6">
            <Briefcase className="h-10 w-10 text-foreground-muted" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-3">
            No Experience Yet
          </h2>
          <p className="text-foreground-secondary mb-8 max-w-md mx-auto">
            Experience entries will appear here once they are added. In the meantime, check out my projects to see what I&apos;ve been working on.
          </p>
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-full font-medium hover:opacity-90 transition-opacity"
          >
            View Projects
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 bg-surface border border-border rounded-xl p-6 card-elevated">
              {/* Avatar */}
              <div className="flex justify-center mb-6">
                <AvatarFrame
                  src={profile.avatarUrl}
                  alt={profile.name}
                  size="md"
                />
              </div>

              {/* Experience Highlights */}
              <h3 className="text-lg font-bold text-foreground mb-4">
                Experience Highlights
              </h3>
              
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-accent-soft flex items-center justify-center flex-shrink-0">
                    <Briefcase className="h-5 w-5 text-accent" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">{experiences.length}</p>
                    <p className="text-sm text-foreground-secondary">Total Experiences</p>
                  </div>
                </div>

                {currentExperiences > 0 && (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center flex-shrink-0">
                      <div className="w-3 h-3 rounded-full bg-success" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-foreground">{currentExperiences}</p>
                      <p className="text-sm text-foreground-secondary">Current Roles</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-accent-soft flex items-center justify-center flex-shrink-0">
                    <Code className="h-5 w-5 text-accent" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">{projectCount}</p>
                    <p className="text-sm text-foreground-secondary">Published Projects</p>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Main content */}
          <main className="lg:col-span-8">
            <ExperienceFilters experiences={experiences} />
          </main>
        </div>
      )}
    </div>
  );
}
