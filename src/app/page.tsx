import { Hero } from "@/components/portfolio/hero";
import { SectionItem } from "@/components/portfolio/section-item";
import { ProjectCard } from "@/components/portfolio/project-card";
import { prisma } from "@/lib/prisma"; // Singleton Prisma Client
import Link from "next/link";

export default async function HomePage() {
  const profile = await prisma.profile.findFirst({
    include: {
      socialLinks: true,
    },
  });

  // Fetching data secara paralel menggunakan Server Components
  const [projects, experiences, educations, certifications] = await Promise.all(
    [
      prisma.project.findMany({ take: 3, orderBy: { createdAt: "desc" } }),
      prisma.experience.findFirst({ orderBy: { startDate: "desc" } }),
      prisma.education.findFirst({ orderBy: { startDate: "desc" } }),
      prisma.certification.findFirst({ orderBy: { issueDate: "desc" } }),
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
        {experiences ? (
          <SectionItem
            title={experiences.position}
            subtitle={experiences.company}
            date={`${experiences.startDate.getFullYear()} - ${experiences.endDate?.getFullYear() || "Present"}`}
          />
        ) : (
          <p className="text-muted-foreground italic">
            Belum ada data pengalaman.
          </p>
        )}
        <Link href="/experiences" className="text-sm font-bold hover:underline">
          View Full Experiences
        </Link>
      </section>

      {/* Education Section */}
      <section className="mt-12">
        <h2 className="text-2xl font-bold mb-4">Educations</h2>
        {educations ? (
          <SectionItem
            imageUrl={educations.imageUrl}
            title={educations.degree}
            subtitle={educations.institution}
            date={`${educations.startDate.getFullYear()} - ${educations.endDate?.getFullYear() || "Present"}`}
          />
        ) : (
          <p className="text-muted-foreground italic">
            Belum ada data pendidikan.
          </p>
        )}
        <Link href="/educations" className="text-sm font-bold hover:underline">
          View Full Educations
        </Link>
      </section>

      {/* Certification Section */}
      <section className="mt-12">
        <h2 className="text-2xl font-bold mb-4">Certifications</h2>
        {certifications ? (
          <SectionItem
            imageUrl={certifications.image}
            title={certifications.name}
            subtitle={certifications.issuingOrg}
            date={`${certifications.issueDate.getFullYear()}`}
          />
        ) : (
          <p className="text-muted-foreground italic">
            Belum ada data sertifikasi.
          </p>
        )}
        <Link
          href="/certifications"
          className="text-sm font-bold hover:underline"
        >
          View Full Certifications
        </Link>
      </section>

      {/* Projects Section */}
      <section className="mt-20 text-center">
        <h2 className="text-3xl font-bold">My Personal Projects</h2>
        <p className="text-slate-500 mt-2 max-w-lg mx-auto">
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
