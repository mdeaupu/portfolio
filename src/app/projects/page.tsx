import { prisma } from "@/lib/prisma";
import { Metadata } from "next";
import { FolderKanban } from "lucide-react";
import { ProjectsExplorer } from "@/components/features/projects-explorer";
import { CTABanner } from "@/components/features/cta-banner";
import { normalizeLanguage } from "@/lib/project-display";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Projects",
  description: "A showcase of real projects I've built, from academic works to practical applications, focusing on solving real-world problems with technology.",
  alternates: {
    canonical: "/projects",
  },
  openGraph: {
    title: "Projects | Dezan.dev",
    description: "A showcase of real projects I've built, from academic works to practical applications, focusing on solving real-world problems with technology.",
    url: "/projects",
  },
};

export default async function ProjectsPage() {
  const [projects, lastSync] = await Promise.all([
    prisma.project.findMany({
      where: { isPublished: true },
      orderBy: [
        { isFeatured: "desc" },
        { sortOrder: "asc" },
        { createdAt: "desc" },
      ],
      select: {
        id: true,
        slug: true,
        title: true,
        subtitle: true,
        description: true,
        imageUrl: true,
        techStack: true,
        category: true,
        status: true,
        isFeatured: true,
        githubDescription: true,
        githubPrimaryLanguage: true,
        githubStars: true,
        githubForks: true,
        githubFullName: true,
      },
    }),
    prisma.syncLog.findFirst({
      where: { status: "SUCCESS" },
      orderBy: { ranAt: "desc" },
    }),
  ]);

  // Aggregate GitHub stats
  const publishedProjects = await prisma.project.findMany({
    where: { isPublished: true },
    select: {
      githubStars: true,
      githubForks: true,
      githubPrimaryLanguage: true,
    },
  });

  const syncedReposCount = publishedProjects.filter(
    (p) => p.githubStars !== null || p.githubForks !== null
  ).length;
  const totalStars = publishedProjects.reduce(
    (sum, p) => sum + (p.githubStars || 0),
    0
  );
  const totalForks = publishedProjects.reduce(
    (sum, p) => sum + (p.githubForks || 0),
    0
  );
  const languageCounts: Record<string, number> = {};
  publishedProjects.forEach((p) => {
    const language = normalizeLanguage(p.githubPrimaryLanguage);
    if (language) {
      languageCounts[language] = (languageCounts[language] || 0) + 1;
    }
  });
  const topLanguages = Object.entries(languageCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([lang]) => lang);

  const githubStats = {
    syncedReposCount,
    totalStars,
    totalForks,
    topLanguages,
    lastSyncedAt: lastSync?.ranAt || null,
  };

  return (
    <main className="max-w-7xl mx-auto px-6 py-12 space-y-12">
      {/* Header */}
      <section className="space-y-4" data-enter>
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs tracking-wider uppercase text-foreground-muted flex items-center gap-2">
            <FolderKanban className="h-4 w-4 text-accent" />
            Projects
          </span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-3">My Projects.</h1>
          <p className="text-lg text-foreground-secondary max-w-3xl">
            A showcase of real projects I&apos;ve built, from academic works to practical
            applications, focusing on solving real-world problems with technology.
          </p>
        </div>
      </section>

      {/* Projects with Filters */}
      {projects.length > 0 ? (
        <ProjectsExplorer projects={projects} githubStats={githubStats} />
      ) : (
        <div className="text-center py-16 border rounded-2xl bg-muted/30">
          <FolderKanban className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-xl font-semibold mb-2">No Projects Yet</h3>
          <p className="text-muted-foreground">
            Check back soon for new projects.
          </p>
        </div>
      )}

      {/* CTA Banner */}
      <CTABanner
        title="More Projects on GitHub."
        description="Explore all my projects, contributions, and experiments on GitHub."
        primaryAction={{
          label: "Visit My GitHub",
          href: "https://github.com/mdeaupu",
          external: true,
        }}
      />
    </main>
  );
}
