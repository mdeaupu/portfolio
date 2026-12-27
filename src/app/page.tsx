import { Hero } from "@/components/portfolio/hero";
import { SectionItem } from "@/components/portfolio/section-item";
import { ProjectCard } from "@/components/portfolio/project-card";
import { prisma } from "@/lib/prisma"; // Singleton Prisma Client
import Link from "next/link";

export const revalidate = 3600;

export default async function HomePage() {
  const profile = await prisma.profile.findFirst({
    include: {
      socialLinks: true,
    },
  });

  // Fetching data secara paralel menggunakan Server Components
  const [projects, experiences, educations, certifications] = await Promise.all(
    [
      // TODO(Prompt 4): add `where: { isPublished: true }` to this query only
      // after the isPublished migration and backfill of existing projects.
      prisma.project.findMany({ take: 3, orderBy: { createdAt: "desc" } }),
      prisma.experience.findMany({ take: 1, orderBy: { startDate: "desc" } }),
      prisma.education.findMany({ take: 1, orderBy: { startDate: "desc" } }),
      prisma.certification.findMany({
        take: 1,
        orderBy: [{ issueDate: "desc" }, { id: "desc" }],
      }),
    ],
  );

  return (
    <main className="max-w-7xl mx-auto px-6 mt-10 pb-20">
      {/* Jika data profile ada, tampilkan secara dinamis */}
      {profile ? (
        <Hero
          name={profile.name}
          role={profile.role}
          bio={profile.bio}
          avatarUrl={profile.avatarUrl}
          socialLinks={profile.socialLinks}
        />
      ) : (
        <div className="py-10">Silakan isi data profil di Prisma Studio.</div>
      )}

      {/* Experience Section */}
      <section className="mt-10">
        <h2 className="text-2xl font-bold mb-4">Experiences</h2>
        {experiences.length > 0 ? (
          <SectionItem
            imageUrl={experiences[0].companyLogo}
            title={experiences[0].position}
            subtitle={experiences[0].company}
            date={`${experiences[0].startDate.getFullYear()} - ${experiences[0].endDate?.getFullYear() || "Present"}`}
          />
        ) : (
          <p className="text-muted-foreground italic">
            No experience data yet.
          </p>
        )}
        {experiences.length > 0 && (
          <Link
            href="/experience"
            className="text-sm font-bold hover:underline"
          >
            View Full Experiences
          </Link>
        )}
      </section>

      {/* Education Section */}
      <section className="mt-12">
        <h2 className="text-2xl font-bold mb-4">Educations</h2>
        {educations.length > 0 ? (
          <SectionItem
            imageUrl={educations[0].imageUrl}
            title={educations[0].degree}
            subtitle={educations[0].institution}
            date={`${educations[0].startDate.getFullYear()} - ${educations[0].endDate?.getFullYear() || "Present"}`}
          />
        ) : (
          <p className="text-muted-foreground italic">
            No education data yet.
          </p>
        )}
        {educations.length > 0 && (
          <Link
            href="/education"
            className="text-sm font-bold hover:underline"
          >
            View Full Educations
          </Link>
        )}
      </section>

      {/* Certification Section */}
      <section className="mt-12">
        <h2 className="text-2xl font-bold mb-4">Certifications</h2>
        {certifications.length > 0 ? (
          <SectionItem
            imageUrl={certifications[0].image}
            title={certifications[0].name}
            subtitle={certifications[0].issuingOrg}
            date={`${certifications[0].issueDate.getFullYear()}`}
          />
        ) : (
          <p className="text-muted-foreground italic">
            No certification data yet.
          </p>
        )}
        {certifications.length > 0 && (
          <Link
            href="/certifications"
            className="text-sm font-bold hover:underline"
          >
            View Full Certifications
          </Link>
        )}
      </section>

      {/* Projects Section */}
      <section className="mt-20 text-center">
        <h2 className="text-3xl font-bold">My Personal Projects</h2>
        <p className="text-slate-700 mt-2 max-w-lg mx-auto">
          I&apos;m gonna be honest. Most of these projects are only half done. A
          lot of my other work are private.
        </p>

        <div className="flex flex-wrap justify-center gap-6 mt-10">
          {projects.map((project) => (
            <Link
              href={`/projects/${project.id}`}
              key={project.id}
              className="group block h-full w-full md:w-[calc(33.333%-1.5rem)] max-w-100 text-left"
            >
              <ProjectCard
                title={project.title}
                description={project.description}
                tags={project.techStack}
                image={project.imageUrl || undefined}
              />
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
