import { Metadata } from "next";
import { GraduationCap, MapPin, Calendar, BookOpen, Award, School } from "lucide-react";
import { PageHeader } from "@/components/features/page-header";
import { prisma } from "@/lib/prisma";
import Image from "next/image";
import { formatDateRange } from "@/lib/format";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Education",
  description: "A continuous learning journey to build a strong foundation in informatics and software engineering.",
  alternates: {
    canonical: "/education",
  },
  openGraph: {
    title: "Education | Dezan.dev",
    description: "A continuous learning journey to build a strong foundation in informatics and software engineering.",
    url: "/education",
  },
};

export default async function EducationPage() {
  // Parallel queries
  const [profile, educations] = await Promise.all([
    prisma.profile.findFirst({
      select: { name: true, avatarUrl: true, location: true },
    }),
    prisma.education.findMany({
      orderBy: [
        { isCurrent: "desc" },
        { sortOrder: "asc" },
        { startDate: "desc" },
      ],
    }),
  ]);

  if (!profile) {
    return <div>Profile not found</div>;
  }

  const latestEducation = educations[0];

  // Collect all unique achievements and coursework
  const allAchievements = new Set<string>();
  const allCoursework = new Set<string>();
  educations.forEach((edu) => {
    edu.achievements.forEach((a: string) => allAchievements.add(a));
    edu.coursework.forEach((c: string) => allCoursework.add(c));
  });

  // Decorative illustration
  const decorativeElement = (
    <div className="flex items-center gap-4 opacity-90">
      <div className="relative">
        <GraduationCap className="h-24 w-24 text-foreground-muted" strokeWidth={1.5} />
      </div>
      <div className="relative">
        <BookOpen className="h-20 w-20 text-foreground-muted" strokeWidth={1.5} />
      </div>
      <div className="relative">
        <School className="h-16 w-16 text-foreground-muted" strokeWidth={1.5} />
      </div>
    </div>
  );

  return (
    <div className="container mx-auto px-6 py-12 max-w-7xl">
      <PageHeader
        badge={{ icon: GraduationCap, label: "Education" }}
        title="My Education Journey."
        description="A continuous learning journey to build a strong foundation in informatics and software engineering."
        decorativeElement={decorativeElement}
      />

      {educations.length === 0 ? (
        // Empty state
        <div className="text-center py-16">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-surface-muted mb-6">
            <GraduationCap className="h-10 w-10 text-foreground-muted" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-3">
            No Education Records Yet
          </h2>
          <p className="text-foreground-secondary mb-8 max-w-md mx-auto">
            Education history will appear here once added.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
            {/* Sidebar - Academic Focus */}
            <aside className="lg:col-span-4">
              <div className="sticky top-24 bg-surface border border-border rounded-2xl p-6">
                {/* Avatar */}
                <div className="flex justify-center mb-6">
                  {profile.avatarUrl ? (
                    <Image
                      src={profile.avatarUrl}
                      alt={profile.name}
                      width={120}
                      height={120}
                      className="rounded-lg pixel-art"
                    />
                  ) : (
                    <div className="w-32 h-32 rounded-full bg-accent-soft flex items-center justify-center text-3xl font-bold text-accent">
                      {profile.name.charAt(0)}
                    </div>
                  )}
                </div>

                {/* Academic Focus */}
                <h3 className="text-lg font-bold text-foreground mb-4">
                  Academic Focus
                </h3>

                {latestEducation && (
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <GraduationCap className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {latestEducation.degree}
                        </p>
                        <p className="text-sm text-foreground-secondary">
                          {latestEducation.fieldOfStudy}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <School className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-foreground-secondary">
                        {latestEducation.institution}
                      </p>
                    </div>

                    <div className="flex items-start gap-3">
                      <Calendar className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-foreground-secondary">
                        {formatDateRange(
                          latestEducation.startDate,
                          latestEducation.endDate,
                          latestEducation.isCurrent
                        )}
                      </p>
                    </div>

                    {latestEducation.location && (
                      <div className="flex items-start gap-3">
                        <MapPin className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
                        <p className="text-sm text-foreground-secondary">
                          {latestEducation.location}
                        </p>
                      </div>
                    )}

                    {latestEducation.gpa && (
                      <div className="pt-3 border-t border-border">
                        <p className="text-xs text-foreground-muted mb-1">Current GPA</p>
                        <p className="text-2xl font-bold text-foreground">
                          {latestEducation.gpa}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </aside>

            {/* Main content - Education History */}
            <main className="lg:col-span-8">
              <div className="mb-6">
                <div className="flex items-center gap-3 mb-2">
                  <BookOpen className="h-6 w-6 text-accent" />
                  <h2 className="text-2xl font-bold text-foreground">Education History</h2>
                </div>
                <p className="text-foreground-secondary">
                  A record of my formal education and academic journey.
                </p>
              </div>

              {/* Timeline */}
              <div className="space-y-8">
                {educations.map((education, index: number) => (
                  <div key={education.id} className="relative">
                    {/* Timeline line */}
                    {index < educations.length - 1 && (
                      <div className="absolute left-6 top-16 w-0.5 h-full bg-border" />
                    )}

                    <div className="flex gap-6">
                      {/* Date badge + icon */}
                      <div className="flex flex-col items-center gap-2 flex-shrink-0">
                        <div className="px-3 py-1 rounded-full bg-accent-soft text-accent text-xs font-medium whitespace-nowrap">
                          {formatDateRange(education.startDate, education.endDate, education.isCurrent)}
                        </div>
                        <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center z-10">
                          <GraduationCap className="h-5 w-5" />
                        </div>
                      </div>

                      {/* Content card */}
                      <div className="flex-1 bg-surface rounded-2xl border border-border p-6">
                        {/* Header */}
                        <div className="mb-4">
                          <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                            <h3 className="text-xl font-bold text-foreground">
                              {education.degree}
                            </h3>
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-medium ${
                                education.isCurrent || !education.endDate
                                  ? "bg-success/10 text-success border border-success/20"
                                  : "bg-surface-muted text-foreground-secondary"
                              }`}
                            >
                              {education.isCurrent || !education.endDate ? "Ongoing" : "Completed"}
                            </span>
                          </div>

                          <p className="text-lg font-medium text-foreground-secondary mb-2">
                            {education.institution}
                          </p>

                          <div className="flex flex-wrap items-center gap-3 text-sm text-foreground-secondary">
                            <span>{education.fieldOfStudy}</span>
                            {education.location && (
                              <>
                                <span className="text-foreground-muted">•</span>
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="h-3 w-3" />
                                  {education.location}
                                </span>
                              </>
                            )}
                            {education.gpa && (
                              <>
                                <span className="text-foreground-muted">•</span>
                                <span className="font-medium">GPA: {education.gpa}</span>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Description */}
                        {education.description && (
                          <p className="text-foreground-secondary mb-4">
                            {education.description}
                          </p>
                        )}

                        {/* Coursework chips */}
                        {education.coursework.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {education.coursework.map((course, i) => (
                              <span
                                key={i}
                                className="px-3 py-1 rounded-full bg-surface-muted text-foreground-secondary text-xs font-medium"
                              >
                                {course}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </main>
          </div>

          {/* Bottom cards - Achievements and Coursework */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Academic Achievements - only show if not empty */}
            {allAchievements.size > 0 && (
              <div className="bg-surface border border-border rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Award className="h-6 w-6 text-accent" />
                  <h3 className="text-xl font-bold text-foreground">Academic Achievements</h3>
                </div>
                <p className="text-sm text-foreground-secondary mb-4">
                  Some notable academic accomplishments.
                </p>
                <ul className="space-y-2">
                  {Array.from(allAchievements).map((achievement, i) => (
                    <li key={i} className="flex gap-2 text-sm text-foreground-secondary">
                      <span className="text-success flex-shrink-0">✓</span>
                      <span>{achievement}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Relevant Coursework - only show if not empty */}
            {allCoursework.size > 0 && (
              <div className="bg-surface border border-border rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <BookOpen className="h-6 w-6 text-accent" />
                  <h3 className="text-xl font-bold text-foreground">Relevant Coursework</h3>
                </div>
                <p className="text-sm text-foreground-secondary mb-4">
                  Key courses that support my skills and project experience.
                </p>
                <div className="flex flex-wrap gap-2">
                  {Array.from(allCoursework).map((course: string, i: number) => (
                    <span
                      key={i}
                      className="px-3 py-2 rounded-lg bg-accent-soft border border-accent/20 text-foreground text-sm font-medium"
                    >
                      {course}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
