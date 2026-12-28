import { prisma } from "@/lib/prisma";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  Home,
  ChevronRight,
  ExternalLink,
  FileText,
  Calendar,
  Star,
  GitFork,
  Code2,
  Target,
  Lightbulb,
  CheckCircle2,
  Layers,
  UserCircle,
  BookOpen,
} from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProjectGallery } from "@/components/features/project-gallery";
import { ProjectCard } from "@/components/features/project-card";
import { ProjectVisualFallback } from "@/components/features/project-visual-fallback";
import { CliReplay } from "@/components/features/cli-replay";
import {
  sanitizeExternalUrl,
  formatDateRange,
  formatProjectCategory,
  formatProjectStatus,
} from "@/lib/format";
import { getDisplaySummary, normalizeLanguage } from "@/lib/project-display";

export const revalidate = 3600;

// Cached lookup function to avoid duplicate queries
const getProjectBySlug = cache(async (slug: string) => {
  // First try slug lookup
  const project = await prisma.project.findFirst({
    where: { slug, isPublished: true },
  });

  // Fallback: try as old CUID and redirect if found
  if (!project) {
    const oldProject = await prisma.project.findFirst({
      where: { id: slug, isPublished: true },
    });
    
    if (oldProject) {
      permanentRedirect(`/projects/${oldProject.slug}`);
    }
  }

  if (!project) {
    notFound();
  }

  return project;
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  const displaySummary = getDisplaySummary(project);
  const metaDescription = displaySummary ?? project.subtitle ?? undefined;

  return {
    title: project.title,
    description: metaDescription,
    alternates: {
      canonical: `/projects/${project.slug}`,
    },
    openGraph: {
      title: `${project.title} | Dezan.dev`,
      description: metaDescription,
      url: `/projects/${project.slug}`,
      images: project.imageUrl ? [project.imageUrl] : [],
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  const displaySummary = getDisplaySummary(project);
  const primaryLanguage = normalizeLanguage(project.githubPrimaryLanguage);
  const normalizedTechStack = Array.from(
    new Set(
      project.techStack
        .map((tech) => normalizeLanguage(tech))
        .filter((tech): tech is string => tech !== null)
    )
  );

  // Related projects
  const relatedProjects = await prisma.project.findMany({
    where: {
      isPublished: true,
      id: { not: project.id },
      OR: [
        { category: project.category },
        { isFeatured: true },
      ],
    },
    take: 2,
    orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }],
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
  });

  const safeDemoUrl = sanitizeExternalUrl(project.demoUrl);
  const safeRepoUrl = sanitizeExternalUrl(project.repoUrl);
  const safeDocUrl = sanitizeExternalUrl(project.documentationUrl);

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-12">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground transition-colors">
          <Home className="h-4 w-4" />
        </Link>
        <ChevronRight className="h-4 w-4" />
        <Link href="/projects" className="hover:text-foreground transition-colors">
          Projects
        </Link>
        <ChevronRight className="h-4 w-4" />
        <span className="text-foreground font-medium">{project.title}</span>
      </nav>

      {/* Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {project.isFeatured && (
                <Badge variant="default">
                  <Star className="mr-1 h-3 w-3" />
                  Featured
                </Badge>
              )}
              <Badge variant="outline">{formatProjectStatus(project.status)}</Badge>
              <Badge variant="secondary">{formatProjectCategory(project.category)}</Badge>
            </div>

            <h1 className="text-4xl md:text-5xl font-bold leading-tight">
              {project.title}
            </h1>

            {project.subtitle && (
              <p className="text-xl text-muted-foreground">{project.subtitle}</p>
            )}
          </div>

          {displaySummary && (
            <p className="text-lg leading-relaxed">{displaySummary}</p>
          )}

          {(project.startDate || project.endDate) && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              {project.startDate && project.endDate
                ? formatDateRange(project.startDate, project.endDate, false)
                : project.startDate
                ? `Started ${new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" }).format(project.startDate)}`
                : project.endDate
                ? `Completed ${new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" }).format(project.endDate)}`
                : null}
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            {safeDemoUrl && (
              <Button asChild size="lg">
                <Link href={safeDemoUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Live Demo
                </Link>
              </Button>
            )}
            {safeRepoUrl && (
              <Button asChild size="lg" variant="outline">
                <Link href={safeRepoUrl} target="_blank" rel="noopener noreferrer">
                  <FaGithub className="mr-2 h-4 w-4" />
                  GitHub Repository
                </Link>
              </Button>
            )}
            {safeDocUrl && (
              <Button asChild size="lg" variant="outline">
                <Link href={safeDocUrl} target="_blank" rel="noopener noreferrer">
                  <FileText className="mr-2 h-4 w-4" />
                  Documentation
                </Link>
              </Button>
            )}
          </div>
        </div>

        {/* Preview Image */}
        <div className="relative aspect-video rounded-xl overflow-hidden border bg-surface-muted image-zoom-container">
          {project.imageUrl ? (
            <Image
              src={project.imageUrl}
              alt={project.title}
              fill
              className="object-contain p-4 image-zoom"
              priority
            />
          ) : (
            <ProjectVisualFallback
              slug={project.slug}
              category={project.category}
              githubPrimaryLanguage={primaryLanguage}
              githubStars={project.githubStars}
              githubForks={project.githubForks}
              summary={displaySummary}
              repoName={project.githubFullName}
              variant="detail"
            />
          )}
        </div>
      </section>

      {/* Gallery */}
      {project.galleryUrls.length > 0 && (
        <ProjectGallery images={project.galleryUrls} projectTitle={project.title} />
      )}

      {/* Problem → Solution */}
      {(project.problem || project.solution) && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {project.problem && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/20">
                  <Target className="h-5 w-5 text-red-600 dark:text-red-400" />
                </div>
                <h2 className="text-2xl font-bold">Problem</h2>
              </div>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                {project.problem}
              </p>
            </div>
          )}
          {project.solution && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/20">
                  <Lightbulb className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
                <h2 className="text-2xl font-bold">Solution</h2>
              </div>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                {project.solution}
              </p>
            </div>
          )}
        </section>
      )}

      {/* Overview / Content */}
      {project.content && (
        <section className="space-y-4">
          <h2 className="text-2xl font-bold">Overview</h2>
          <div className="prose prose-slate dark:prose-invert max-w-none">
            {project.content.split("\n\n").map((paragraph, idx) => (
              <p key={idx} className="text-muted-foreground leading-relaxed">
                {paragraph}
              </p>
            ))}
          </div>
        </section>
      )}

      {/* Interactive CLI Replay — only rendered for projects with a replay config */}
      <CliReplay slug={project.slug} />

      {/* Features & Tech Stack */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {project.features.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-bold">Key Features</h2>
            </div>
            <ul className="space-y-2">
              {project.features.map((feature, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-muted-foreground">{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {normalizedTechStack.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Layers className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-bold">Technology Stack</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {normalizedTechStack.map((tech) => (
                <Badge key={tech} variant="secondary" className="text-sm">
                  {tech}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Contributions & Learnings */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {(project.role || project.contributions.length > 0) && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <UserCircle className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-bold">My Contribution</h2>
            </div>
            {project.role && (
              <p className="text-muted-foreground">
                <span className="font-medium text-foreground">Role:</span> {project.role}
              </p>
            )}
            {project.contributions.length > 0 && (
              <ul className="space-y-2">
                {project.contributions.map((contribution, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary shrink-0 mt-2"></div>
                    <span className="text-muted-foreground">{contribution}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {project.learnings.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <BookOpen className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-bold">Challenges & Learnings</h2>
            </div>
            <ul className="space-y-2">
              {project.learnings.map((learning, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-primary shrink-0 mt-2"></div>
                  <span className="text-muted-foreground">{learning}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* GitHub Sync Snapshot */}
      {project.syncFromGithub && (
        <section className="rounded-2xl border bg-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <FaGithub className="h-6 w-6" />
            <h2 className="text-2xl font-bold">GitHub Sync Snapshot</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {project.githubStars !== null && (
              <div>
                <div className="flex items-center gap-1.5 text-muted-foreground text-sm mb-1">
                  <Star className="h-4 w-4" />
                  Stars
                </div>
                <div className="text-2xl font-bold">{project.githubStars}</div>
              </div>
            )}
            {project.githubForks !== null && (
              <div>
                <div className="flex items-center gap-1.5 text-muted-foreground text-sm mb-1">
                  <GitFork className="h-4 w-4" />
                  Forks
                </div>
                <div className="text-2xl font-bold">{project.githubForks}</div>
              </div>
            )}
            {primaryLanguage && (
              <div>
                <div className="flex items-center gap-1.5 text-muted-foreground text-sm mb-1">
                  <Code2 className="h-4 w-4" />
                  Language
                </div>
                <div className="text-lg font-semibold">
                  {primaryLanguage}
                </div>
              </div>
            )}
            {project.githubPushedAt && (
              <div>
                <div className="text-muted-foreground text-sm mb-1">Last Pushed</div>
                <div className="text-sm font-medium">
                  {new Intl.DateTimeFormat("en-US", {
                    month: "short",
                    year: "numeric",
                    timeZone: "UTC",
                  }).format(project.githubPushedAt)}
                </div>
              </div>
            )}
          </div>
          {project.githubSyncedAt && (
            <p className="text-xs text-muted-foreground">
              Last synced{" "}
              {new Intl.DateTimeFormat("en-US", {
                month: "short",
                year: "numeric",
                timeZone: "UTC",
              }).format(project.githubSyncedAt)}
            </p>
          )}
        </section>
      )}

      {/* Related Projects */}
      {relatedProjects.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Related Projects</h2>
            <Link
              href="/projects"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              View All Projects →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {relatedProjects.map((relatedProject) => (
              <ProjectCard
                key={relatedProject.id}
                slug={relatedProject.slug}
                title={relatedProject.title}
                subtitle={relatedProject.subtitle}
                description={relatedProject.description}
                imageUrl={relatedProject.imageUrl}
                techStack={relatedProject.techStack}
                isFeatured={relatedProject.isFeatured}
                status={relatedProject.status}
                category={relatedProject.category}
                githubDescription={relatedProject.githubDescription}
                githubPrimaryLanguage={normalizeLanguage(relatedProject.githubPrimaryLanguage)}
                githubStars={relatedProject.githubStars}
                githubForks={relatedProject.githubForks}
                githubFullName={relatedProject.githubFullName}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
