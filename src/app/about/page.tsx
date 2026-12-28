import { Metadata } from "next";
import Link from "next/link";
import { User, MapPin, GraduationCap, Mail, Code2 } from "lucide-react";
import { PageHeader } from "@/components/features/page-header";
import { CTABanner } from "@/components/features/cta-banner";
import { AvatarFrame } from "@/components/ui/avatar-frame";
import { prisma } from "@/lib/prisma";
import { normalizeLanguage } from "@/lib/project-display";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "About",
  description: "Get to know me better — my background, interests, skills, and what drives me in the world of technology.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About | Dezan.dev",
    description: "Get to know me better — my background, interests, skills, and what drives me in the world of technology.",
    url: "/about",
  },
};

export default async function AboutPage() {
  // Parallel queries
  const [profile, projects, experiences, educations, certifications] = await Promise.all([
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
      select: { techStack: true, category: true },
    }),
    prisma.experience.findMany({
      select: { technologies: true },
    }),
    prisma.education.findFirst({
      where: { isCurrent: true },
      orderBy: [
        { isCurrent: "desc" },
        { startDate: "desc" },
      ],
    }),
    prisma.certification.findMany({
      select: { skills: true, category: true },
    }),
  ]);

  if (!profile) {
    return <div>Profile not found</div>;
  }

  // Collect unique tech stack from projects, experiences, and certifications
  const allTechStack = new Set<string>();
  const addTech = (tech: string) => {
    const normalized = normalizeLanguage(tech);
    if (normalized) allTechStack.add(normalized);
  };
  projects.forEach((p) => p.techStack.forEach(addTech));
  experiences.forEach((e) => e.technologies.forEach(addTech));
  certifications.forEach((c) => c.skills.forEach(addTech));
  const techStackArray = Array.from(allTechStack).sort();

  // Collect unique project categories
  const projectCategories = new Set<string>();
  projects.forEach((p) => projectCategories.add(p.category));

  // Collect unique certification categories
  const certCategories = new Set<string>();
  certifications.forEach((c) => {
    if (c.category) certCategories.add(c.category);
  });

  const allCategories = new Set([...projectCategories, ...certCategories]);

  // Decorative illustration
  const decorativeElement = (
    <div className="flex items-center gap-4">
      {/* Avatar card */}
      <AvatarFrame
        src={profile.avatarUrl}
        alt={profile.name}
        size="lg"
      />

      {/* Code window */}
      <div className="terminal-window w-72">
        <div className="flex items-center justify-between px-3 py-2 bg-surface-muted border-b border-border">
          <div className="flex gap-1.5">
            <div className="w-2 h-2 rounded-full bg-danger/70" />
            <div className="w-2 h-2 rounded-full bg-warning/70" />
            <div className="w-2 h-2 rounded-full bg-success/70" />
          </div>
        </div>
        <div className="p-4">
          <div className="font-mono text-xs text-foreground-secondary space-y-1">
            <div className="terminal-line text-foreground-muted">{"{"}</div>
            <div className="terminal-line grid grid-cols-[auto,1fr] gap-x-3 items-baseline pl-4 min-w-0">
              <span className="text-foreground-muted whitespace-nowrap">role:</span>
              <span className="text-accent break-words min-w-0">{`"${profile.role}"`}</span>
            </div>
            {profile.location && (
              <div className="terminal-line grid grid-cols-[auto,1fr] gap-x-3 items-baseline pl-4 min-w-0">
                <span className="text-foreground-muted whitespace-nowrap">location:</span>
                <span className="text-accent break-words min-w-0">{`"${profile.location}"`}</span>
              </div>
            )}
            {profile.availabilityStatus && (
              <div className="terminal-line grid grid-cols-[auto,1fr] gap-x-3 items-baseline pl-4 min-w-0">
                <span className="text-foreground-muted whitespace-nowrap">availability:</span>
                <span className="text-success break-words min-w-0">{`"${profile.availabilityStatus}"`}</span>
              </div>
            )}
            <div className="terminal-line text-foreground-muted">{"}"}</div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="container mx-auto px-6 py-12 max-w-7xl">
      <PageHeader
        badge={{ icon: User, label: "About Me" }}
        title="More About Me."
        description="Get to know me better — my background, interests, skills, and what drives me in the world of technology."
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

      {/* Bento cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-12">
        {/* Who I Am - larger card */}
        <div className="lg:col-span-7 bg-surface border border-border rounded-2xl p-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-accent-soft flex items-center justify-center">
              <User className="h-6 w-6 text-accent" />
            </div>
            <h2 className="text-2xl font-bold text-foreground">Who I Am</h2>
          </div>

          <p className="text-foreground-secondary text-lg leading-relaxed mb-6">
            I&apos;m M. Dezan Audiza Putra (mdeaupu), a software and AI engineer passionate about building meaningful digital solutions. {profile.bio}
          </p>

          <div className="space-y-3">
            {profile.location && (
              <div className="flex items-center gap-3 text-foreground-secondary">
                <MapPin className="h-5 w-5 text-accent" />
                <span>{profile.location}</span>
              </div>
            )}

            {educations && (
              <div className="flex items-center gap-3 text-foreground-secondary">
                <GraduationCap className="h-5 w-5 text-accent" />
                <span>{educations.degree} in {educations.fieldOfStudy} at {educations.institution}</span>
              </div>
            )}

            {profile.showEmail && profile.email && (
              <div className="flex items-center gap-3 text-foreground-secondary">
                <Mail className="h-5 w-5 text-accent" />
                <a href={`mailto:${profile.email}`} className="hover:text-foreground">
                  {profile.email}
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Focus & Areas */}
        {allCategories.size > 0 && (
          <div className="lg:col-span-5 bg-surface border border-border rounded-2xl p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-accent-soft flex items-center justify-center">
                <Code2 className="h-6 w-6 text-accent" />
              </div>
              <h2 className="text-2xl font-bold text-foreground">Focus & Areas</h2>
            </div>

            <p className="text-foreground-secondary mb-4">
              Some areas I enjoy exploring and continuously learning.
            </p>

            <div className="grid grid-cols-2 gap-3">
              {Array.from(allCategories).map((category) => (
                <div key={category} className="bg-accent-soft/60 dark:bg-accent-soft border border-accent/20 rounded-lg p-4 text-center">
                  <p className="text-sm font-medium text-foreground">
                    {category.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Tech Stack & Tools */}
      {techStackArray.length > 0 && (
        <div className="bg-surface border border-border rounded-2xl p-8 mb-12">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-full bg-accent-soft flex items-center justify-center">
              <Code2 className="h-6 w-6 text-accent" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-foreground">Tech Stack & Tools</h2>
              <p className="text-foreground-secondary">
                Technologies and tools I use to build digital solutions.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {techStackArray.map((tech) => (
              <span
                key={tech}
                className="px-4 py-2 rounded-full bg-surface-muted text-foreground-secondary text-sm font-medium border border-border hover:border-border-strong transition-colors"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* CTA Banner */}
      <CTABanner
        title="Explore My Work"
        description="Check out my projects and get in touch if you'd like to collaborate."
        primaryAction={{ label: "View Projects", href: "/projects" }}
        secondaryAction={{ label: "Contact Me", href: "/contact" }}
      />
    </div>
  );
}
