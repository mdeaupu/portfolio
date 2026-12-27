import { prisma } from "@/lib/prisma";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Briefcase, GraduationCap, Award } from "lucide-react";
import { FaGithub, FaLinkedin, FaEnvelope } from "react-icons/fa";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProjectCard } from "@/components/features/project-card";
import { GithubSummary } from "@/components/features/github-summary";
import { CTABanner } from "@/components/features/cta-banner";
import { sanitizeExternalUrl, formatDateRange } from "@/lib/format";

export const revalidate = 3600;

export default async function HomePage() {
  // Parallel queries
  const [
    profile,
    projects,
    experiences,
    educations,
    certifications,
    projectCount,
    experienceCount,
    certificationCount,
    lastSync,
  ] = await Promise.all([
    prisma.profile.findFirst({
      include: {
        socialLinks: {
          where: { isVisible: true },
          orderBy: { sortOrder: "asc" },
        },
      },
    }),
    prisma.project.findMany({
      where: { isPublished: true },
      orderBy: [
        { isFeatured: "desc" },
        { sortOrder: "asc" },
        { createdAt: "desc" },
      ],
      take: 3,
    }),
    prisma.experience.findMany({
      orderBy: [
        { isCurrent: "desc" },
        { sortOrder: "asc" },
        { startDate: "desc" },
      ],
      take: 2,
    }),
    prisma.education.findMany({
      orderBy: [
        { isCurrent: "desc" },
        { sortOrder: "asc" },
        { startDate: "desc" },
      ],
      take: 2,
    }),
    prisma.certification.findMany({
      orderBy: [{ sortOrder: "asc" }, { issueDate: "desc" }],
      take: 2,
    }),
    prisma.project.count({ where: { isPublished: true } }),
    prisma.experience.count(),
    prisma.certification.count(),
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

  const syncedReposCount = publishedProjects.filter((p) => p.githubStars !== null || p.githubForks !== null).length;
  const totalStars = publishedProjects.reduce((sum, p) => sum + (p.githubStars || 0), 0);
  const totalForks = publishedProjects.reduce((sum, p) => sum + (p.githubForks || 0), 0);
  const languageCounts: Record<string, number> = {};
  publishedProjects.forEach((p) => {
    if (p.githubPrimaryLanguage) {
      languageCounts[p.githubPrimaryLanguage] = (languageCounts[p.githubPrimaryLanguage] || 0) + 1;
    }
  });
  const topLanguages = Object.entries(languageCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([lang]) => lang);

  // Collect unique tech tags
  const allTechTags = new Set<string>();
  projects.forEach((p) => p.techStack.forEach((tech) => allTechTags.add(tech)));
  experiences.forEach((e) => e.technologies.forEach((tech) => allTechTags.add(tech)));
  const techStackPreview = Array.from(allTechTags).slice(0, 8);

  // Safe social links
  const safeSocialLinks = profile?.socialLinks
    .map((link) => ({
      ...link,
      url: sanitizeExternalUrl(link.url),
    }))
    .filter((link) => link.url !== null) as Array<{ platform: string; url: string; label: string | null }>;

  const githubLink = safeSocialLinks.find((l) => l.platform.toLowerCase() === "github")?.url;
  const linkedinLink = safeSocialLinks.find((l) => l.platform.toLowerCase() === "linkedin")?.url;

  // JSON-LD Person schema
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://mdeaupu.vercel.app").replace(/\/$/, "");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile?.name || "M. Dezan Audiza Putra",
    alternateName: ["M. Dezan", "Dezan Audiza", "Dezan Putra", "Dezan", "mdeaupu"],
    jobTitle: profile?.role || "Software & AI Engineering",
    url: baseUrl,
    ...(profile?.showEmail && profile?.email ? { email: profile.email } : {}),
    sameAs: safeSocialLinks.map((link) => link.url),
  };
  // Sanitize JSON-LD to prevent XSS (safe for dangerouslySetInnerHTML per Next.js docs)
  const jsonLdString = JSON.stringify(jsonLd).replace(/</g, "\\u003c");

  return (
    <>
      {/* JSON-LD structured data for search engines */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString }}
      />
      <main className="max-w-7xl mx-auto px-6 py-12 space-y-16 md:space-y-24">
      {/* Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        <div className="space-y-6">
          <Badge variant="secondary" className="w-fit">
            Hi, I&apos;m {profile?.name || "Dezan"}
          </Badge>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
            {profile?.headline || profile?.role || "Software & AI Engineering"}
          </h1>
          
          <p className="text-lg text-muted-foreground leading-relaxed">
            {profile?.bio || "Building scalable, useful, and impactful digital solutions."}
          </p>
          
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/projects">
                View Projects <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            {githubLink && (
              <Button asChild size="lg" variant="outline">
                <Link href={githubLink} target="_blank" rel="noopener noreferrer">
                  <FaGithub className="mr-2 h-4 w-4" />
                  GitHub
                </Link>
              </Button>
            )}
          </div>
          
          {safeSocialLinks.length > 0 && (
            <div className="flex items-center gap-4 pt-2">
              {safeSocialLinks.map((link) => {
                const platform = link.platform.toLowerCase();
                return (
                  <Link
                    key={link.platform}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-foreground transition-colors"
                    aria-label={link.label || link.platform}
                  >
                    {platform === "github" && <FaGithub className="h-5 w-5" />}
                    {platform === "linkedin" && <FaLinkedin className="h-5 w-5" />}
                    {(platform === "email" || platform === "mail") && <FaEnvelope className="h-5 w-5" />}
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Code Window Motif */}
        <div className="rounded-2xl border bg-muted/30 p-6 backdrop-blur-sm">
          <div className="flex items-center gap-2 mb-4">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/60"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500/60"></div>
              <div className="w-3 h-3 rounded-full bg-green-500/60"></div>
            </div>
          </div>
          
          <div className="flex gap-6">
            {profile?.avatarUrl && (
              <div className="shrink-0">
                <Image
                  src={profile.avatarUrl}
                  alt={profile.name}
                  width={120}
                  height={120}
                  className="rounded-lg pixel-art"
                />
              </div>
            )}
            
            <div className="font-mono text-xs md:text-sm space-y-1 text-foreground/80 overflow-x-auto">
              <div>{"{"}</div>
              <div className="pl-4">
                <span className="text-muted-foreground">&quot;role&quot;:</span>{" "}
                <span className="text-green-600 dark:text-green-400">&quot;{profile?.role || "Student"}&quot;</span>
                {!profile?.location && !profile?.availabilityStatus ? "" : ","}
              </div>
              {profile?.location && (
                <div className="pl-4">
                  <span className="text-muted-foreground">&quot;location&quot;:</span>{" "}
                  <span className="text-green-600 dark:text-green-400">&quot;{profile.location}&quot;</span>
                  {!profile?.availabilityStatus ? "" : ","}
                </div>
              )}
              {profile?.availabilityStatus && (
                <div className="pl-4">
                  <span className="text-muted-foreground">&quot;status&quot;:</span>{" "}
                  <span className="text-green-600 dark:text-green-400">&quot;{profile.availabilityStatus}&quot;</span>
                </div>
              )}
              <div>{"}"}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="text-center space-y-2">
          <div className="text-3xl md:text-4xl font-bold">{projectCount}</div>
          <div className="text-sm text-muted-foreground">
            {projectCount === 1 ? "Published Project" : "Published Projects"}
          </div>
        </div>
        <div className="text-center space-y-2">
          <div className="text-3xl md:text-4xl font-bold">{certificationCount}</div>
          <div className="text-sm text-muted-foreground">
            {certificationCount === 1 ? "Certification" : "Certifications"}
          </div>
        </div>
        <div className="text-center space-y-2">
          <div className="text-3xl md:text-4xl font-bold">{experienceCount}</div>
          <div className="text-sm text-muted-foreground">
            {experienceCount === 1 ? "Experience Entry" : "Experience Entries"}
          </div>
        </div>
        <div className="text-center space-y-2">
          <div className="text-3xl md:text-4xl font-bold">
            {educations[0]?.degree ? educations[0].degree.split(" ")[0] : "S1"}
          </div>
          <div className="text-sm text-muted-foreground">Education</div>
        </div>
      </section>

      {/* Tech Stack Preview */}
      {techStackPreview.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-2xl font-bold">Tech Stack</h2>
          <div className="flex flex-wrap gap-2">
            {techStackPreview.map((tech) => (
              <Badge key={tech} variant="outline" className="text-sm">
                {tech}
              </Badge>
            ))}
            <Link href="/about" className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center">
              + More
            </Link>
          </div>
        </section>
      )}

      {/* Two Column Bento: Experience | Education + Certifications */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Experience Timeline */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Briefcase className="h-6 w-6" />
              Experience
            </h2>
            {experiences.length > 0 && (
              <Link href="/experience" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                View Full Experience →
              </Link>
            )}
          </div>
          
          {experiences.length > 0 ? (
            <div className="space-y-4">
              {experiences.map((exp) => (
                <div key={exp.id} className="border rounded-xl p-5 bg-card">
                  <h3 className="font-semibold text-lg">{exp.position}</h3>
                  <p className="text-muted-foreground">{exp.company}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {formatDateRange(exp.startDate, exp.endDate, exp.isCurrent)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm py-8">
              No experience entries yet.
            </p>
          )}
        </div>

        {/* Education + Certifications Stack */}
        <div className="space-y-6">
          {/* Education */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <GraduationCap className="h-6 w-6" />
                Education
              </h2>
              {educations.length > 0 && (
                <Link href="/education" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  View Education →
                </Link>
              )}
            </div>
            
            {educations.length > 0 ? (
              <div className="space-y-3">
                {educations.map((edu) => (
                  <div key={edu.id} className="border rounded-xl p-5 bg-card">
                    <h3 className="font-semibold">{edu.degree}</h3>
                    <p className="text-sm text-muted-foreground">{edu.institution}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatDateRange(edu.startDate, edu.endDate, edu.isCurrent)}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm py-4">
                No education entries yet.
              </p>
            )}
          </div>

          {/* Certifications */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Award className="h-6 w-6" />
                Certifications
              </h2>
              {certifications.length > 0 && (
                <Link href="/certifications" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  View Certifications →
                </Link>
              )}
            </div>
            
            {certifications.length > 0 ? (
              <div className="space-y-3">
                {certifications.map((cert) => (
                  <div key={cert.id} className="border rounded-xl p-5 bg-card">
                    <h3 className="font-semibold">{cert.name}</h3>
                    <p className="text-sm text-muted-foreground">{cert.issuingOrg}</p>
                    {cert.issueDate && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Intl.DateTimeFormat("en-US", { year: "numeric", timeZone: "UTC" }).format(cert.issueDate)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm py-4">
                No certifications yet.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      {projects.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-bold">Featured Projects</h2>
            <Link href="/projects" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              View All Projects →
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                slug={project.slug}
                title={project.title}
                subtitle={project.subtitle}
                description={project.description}
                imageUrl={project.imageUrl}
                techStack={project.techStack}
                isFeatured={project.isFeatured}
                status={project.status}
              />
            ))}
          </div>
        </section>
      )}

      {/* GitHub Activity */}
      <GithubSummary
        variant="horizontal"
        syncedReposCount={syncedReposCount}
        totalStars={totalStars}
        totalForks={totalForks}
        topLanguages={topLanguages}
        lastSyncedAt={lastSync?.ranAt || null}
      />

      {/* CTA Banner */}
      <CTABanner
        title="Let's Connect"
        description="Feel free to reach out for collaboration, projects, or just a friendly discussion."
        primaryAction={{
          label: "Contact Me",
          href: "/contact",
        }}
        secondaryAction={
          linkedinLink
            ? {
                label: "LinkedIn",
                href: linkedinLink,
                external: true,
              }
            : githubLink
            ? {
                label: "GitHub",
                href: githubLink,
                external: true,
              }
            : undefined
        }
      />
      </main>
    </>
  );
}
