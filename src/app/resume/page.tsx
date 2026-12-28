import { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ResumeActions } from "@/components/features/resume-actions";
import {
  formatDateRange,
  formatExperienceType,
  formatMonthYear,
  formatProjectCategory,
  sanitizeExternalUrl,
} from "@/lib/format";
import { getDisplaySummary, normalizeLanguage } from "@/lib/project-display";

function getNormalizedTechList(items: string[]): string[] {
  return Array.from(
    new Set(
      items
        .map((item) => normalizeLanguage(item))
        .filter((item): item is string => item !== null)
    )
  );
}

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Resume",
  description:
    "Printable resume of M. Dezan Audiza Putra — experience, education, selected projects, and certifications.",
  alternates: {
    canonical: "/resume",
  },
  openGraph: {
    title: "Resume | Dezan.dev",
    description:
      "Printable resume of M. Dezan Audiza Putra — experience, education, selected projects, and certifications.",
    url: "/resume",
  },
};

export default async function ResumePage() {
  const [profile, experiences, educations, certifications, projects] =
    await Promise.all([
      prisma.profile.findFirst({
        include: {
          socialLinks: {
            where: { isVisible: true },
            orderBy: { sortOrder: "asc" },
          },
        },
      }),
      prisma.experience.findMany({
        orderBy: [
          { isCurrent: "desc" },
          { sortOrder: "asc" },
          { startDate: "desc" },
        ],
      }),
      prisma.education.findMany({
        orderBy: [
          { isCurrent: "desc" },
          { sortOrder: "asc" },
          { startDate: "desc" },
        ],
      }),
      prisma.certification.findMany({
        orderBy: [{ sortOrder: "asc" }, { issueDate: "desc" }],
        select: {
          id: true,
          name: true,
          issuingOrg: true,
          issueDate: true,
          credentialId: true,
          credentialUrl: true,
        },
      }),
      prisma.project.findMany({
        where: { isPublished: true },
        orderBy: [
          { isFeatured: "desc" },
          { sortOrder: "asc" },
          { createdAt: "desc" },
        ],
        take: 4,
        select: {
          id: true,
          slug: true,
          title: true,
          subtitle: true,
          description: true,
          githubDescription: true,
          techStack: true,
          category: true,
          role: true,
        },
      }),
    ]);

  if (!profile) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-16">
        <h1 className="mb-3 text-2xl font-bold">Resume unavailable</h1>
        <p className="text-foreground-secondary">
          Profile information has not been configured yet.
        </p>
      </main>
    );
  }

  const socialLinks = profile.socialLinks
    .map((link) => ({
      platform: link.platform,
      label: link.label || link.platform,
      url: sanitizeExternalUrl(link.url),
    }))
    .filter(
      (link): link is { platform: string; label: string; url: string } =>
        link.url !== null
    );

  const contactLabel = (url: string) =>
    url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");

  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-6 sm:py-12 print:max-w-none print:p-0">
      <ResumeActions />

      <article className="resume-page rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8 md:p-10 print:rounded-none print:border-0 print:bg-white print:p-0 print:shadow-none">
        <header className="resume-section border-b border-border pb-6 print:pb-4">
          <p className="eyebrow mb-2">Resume</p>
          <h1 className="text-3xl font-bold leading-tight text-foreground sm:text-4xl print:text-3xl">
            {profile.name}
          </h1>
          <p className="mt-1.5 text-base font-medium text-accent sm:text-lg">
            {profile.headline || profile.role}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-foreground-secondary sm:text-sm">
            {profile.location && <span>{profile.location}</span>}
            {profile.showEmail && profile.email && (
              <a
                href={`mailto:${profile.email}`}
                className="transition-colors hover:text-foreground print:text-foreground"
              >
                {profile.email}
              </a>
            )}
            {socialLinks.map((link) => (
              <a
                key={link.platform}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-foreground print:text-foreground"
              >
                {link.label}: {contactLabel(link.url)}
              </a>
            ))}
          </div>
        </header>

        <div className="mt-6 space-y-7 print:mt-5 print:space-y-5">
          {profile.bio && (
            <section className="resume-section space-y-2">
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
                Summary
              </h2>
              <p className="text-sm leading-relaxed text-foreground-secondary">
                {profile.bio}
              </p>
            </section>
          )}

          {experiences.length > 0 && (
            <section className="resume-section space-y-3">
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
                Experience
              </h2>
              <div className="space-y-4">
                {experiences.map((experience) => {
                  const highlights =
                    experience.achievements.length > 0
                      ? experience.achievements.slice(0, 2)
                      : experience.responsibilities.slice(0, 2);

                  return (
                    <div
                      key={experience.id}
                      className="resume-item space-y-1.5"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                        <h3 className="text-sm font-semibold text-foreground sm:text-[15px]">
                          {experience.position}
                        </h3>
                        <span className="font-mono text-[11px] text-foreground-muted">
                          {formatDateRange(
                            experience.startDate,
                            experience.endDate,
                            experience.isCurrent
                          )}
                        </span>
                      </div>
                      <p className="text-xs text-foreground-secondary sm:text-sm">
                        <span className="font-medium text-foreground">
                          {experience.company}
                        </span>
                        {experience.location ? ` · ${experience.location}` : ""}
                        {` · ${formatExperienceType(experience.type)}`}
                      </p>
                      <p className="text-xs leading-relaxed text-foreground-secondary sm:text-sm">
                        {experience.description}
                      </p>
                      {highlights.length > 0 && (
                        <ul className="space-y-0.5 text-xs leading-relaxed text-foreground-secondary sm:text-sm">
                          {highlights.map((item, index) => (
                            <li key={index} className="flex gap-2">
                              <span className="shrink-0 text-accent">•</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                      {getNormalizedTechList(experience.technologies).length > 0 && (
                        <p className="font-mono text-[10px] text-foreground-muted sm:text-[11px]">
                          {getNormalizedTechList(experience.technologies).join(" · ")}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {educations.length > 0 && (
            <section className="resume-section space-y-3">
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
                Education
              </h2>
              <div className="space-y-3">
                {educations.map((education) => (
                  <div
                    key={education.id}
                    className="resume-item space-y-1"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                      <h3 className="text-sm font-semibold text-foreground sm:text-[15px]">
                        {education.degree} — {education.fieldOfStudy}
                      </h3>
                      <span className="font-mono text-[11px] text-foreground-muted">
                        {formatDateRange(
                          education.startDate,
                          education.endDate,
                          education.isCurrent
                        )}
                      </span>
                    </div>
                    <p className="text-xs text-foreground-secondary sm:text-sm">
                      {education.institution}
                      {education.location ? ` · ${education.location}` : ""}
                      {education.gpa ? ` · GPA ${education.gpa}` : ""}
                    </p>
                    {education.description && (
                      <p className="text-xs leading-relaxed text-foreground-secondary sm:text-sm">
                        {education.description}
                      </p>
                    )}
                    {education.coursework.length > 0 && (
                      <p className="text-[11px] leading-relaxed text-foreground-muted">
                        Coursework: {education.coursework.slice(0, 5).join(", ")}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {projects.length > 0 && (
            <section className="resume-section space-y-3">
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
                Selected Projects
              </h2>
              <div className="space-y-3">
                {projects.map((project) => {
                  const summary = getDisplaySummary(project);
                  const techStack = getNormalizedTechList(project.techStack);

                  return (
                    <div
                      key={project.id}
                      className="resume-item space-y-1"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                        <h3 className="text-sm font-semibold text-foreground sm:text-[15px]">
                          <Link
                            href={`/projects/${project.slug}`}
                            className="transition-colors hover:text-accent print:text-foreground"
                          >
                            {project.title}
                          </Link>
                        </h3>
                        <span className="font-mono text-[11px] text-foreground-muted">
                          {formatProjectCategory(project.category)}
                        </span>
                      </div>
                      {project.subtitle && (
                        <p className="text-xs font-medium text-foreground-secondary sm:text-sm">
                          {project.subtitle}
                        </p>
                      )}
                      {summary && (
                        <p className="text-xs leading-relaxed text-foreground-secondary sm:text-sm">
                          {summary}
                        </p>
                      )}
                      {project.role && (
                        <p className="text-[11px] text-foreground-secondary">
                          Role: {project.role}
                        </p>
                      )}
                      {techStack.length > 0 && (
                        <p className="font-mono text-[10px] text-foreground-muted sm:text-[11px]">
                          {techStack.slice(0, 6).join(" · ")}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {certifications.length > 0 && (
            <section className="resume-section space-y-3">
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
                Certifications
              </h2>
              <div className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
                {certifications.map((certification) => (
                  <div
                    key={certification.id}
                    className="resume-item text-xs leading-relaxed text-foreground-secondary sm:text-sm"
                  >
                    <span className="font-medium text-foreground">
                      {certification.name}
                    </span>
                    {" — "}
                    <span>{certification.issuingOrg}</span>
                    {` (${formatMonthYear(certification.issueDate)})`}
                    {certification.credentialId && (
                      <span className="block font-mono text-[10px] text-foreground-muted">
                        ID: {certification.credentialId}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    </main>
  );
}
