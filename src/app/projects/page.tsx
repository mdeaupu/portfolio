export const revalidate = 3600;

import Link from "next/link";
import { ProjectCard } from "@/components/portfolio/project-card";
import { Container } from "@/components/layout/container";
import { prisma } from "@/lib/prisma";

export default async function ProjectsPage() {
  const projects = await prisma.project.findMany({
    where: { isPublished: true },
    orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return (
    <main className="w-full py-10">
      <Container>
        <h1 className="text-3xl font-bold mb-6">Projects</h1>
        <p className="mb-8">
          Featured and published projects. More detail on each project page.
        </p>
        {projects.length === 0 ? (
          <p className="text-muted-foreground italic">
            No published projects yet.
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <Link
                key={project.id}
                // TODO(Prompt 5): Change to `/projects/${project.slug}` when [slug] route is implemented
                href={`/projects/${project.id}`}
                className="group block"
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
        )}
      </Container>
    </main>
  );
}
