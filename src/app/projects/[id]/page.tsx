import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Globe, Calendar, Cpu, Star, Code2 } from "lucide-react"; // Tambahkan Star & Code2
import { FaGithub } from "react-icons/fa";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { getGithubStats, getRecentCommits } from "@/lib/github";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await prisma.project.findUnique({ where: { id: id } });
  const prj = await prisma.project.findMany({ where: { id: id } });

  if (!project) notFound();

  // Ambil data secara paralel agar cepat
  const [githubData, commits] = await Promise.all([
    getGithubStats(project.repoUrl),
    getRecentCommits(project.repoUrl),
  ]);

  if (prj.length === 0) {
    redirect("/");
  }

  return (
    <main className="max-w-7xl mx-auto px-6 py-10">
      {/* Navigation */}
      <div className="flex items-center gap-2 mb-6">
        <Link
          href="/"
          className="p-2 hover:bg-slate-100 rounded-full transition-colors"
        >
          <ArrowLeft className="h-6 w-6" />
        </Link>
        <span className="text-xl font-medium">mdeaupu</span>
      </div>

      {/* Header Section */}
      <header className="space-y-4 mb-8">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
              {project.title}
            </h1>
            {/* Tampilkan Star Count dari GitHub jika ada */}
            {githubData && (
              <Badge
                variant="outline"
                className="flex gap-1 items-center border-yellow-500/50 text-yellow-600"
              >
                <Star className="h-3 w-3 fill-yellow-500" />{" "}
                {githubData.stargazers_count}
              </Badge>
            )}
          </div>
          <p className="text-xl text-muted-foreground leading-relaxed max-w-3xl">
            {project.description}
          </p>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          {project.techStack.map((tech) => (
            <Badge
              key={tech}
              variant="secondary"
              className="px-3 py-1 text-sm font-medium"
            >
              {tech}
            </Badge>
          ))}
        </div>
      </header>

      {/* Hero Image */}
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border bg-muted mb-12 shadow-xl">
        {project.imageUrl ? (
          <Image
            src={project.imageUrl}
            alt={project.title}
            fill
            className="object-cover"
            priority
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
            No Preview Image Available
          </div>
        )}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          <section>
            <h2 className="text-2xl font-bold mb-4">About the Project</h2>
            <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed">
              {project.content ||
                "No detailed information provided for this project."}
            </div>
          </section>

          <section className="pt-4">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              Recent Updates
            </h2>
            <div className="space-y-4">
              {commits.length > 0 ? (
                commits.map((item) => (
                  <div
                    key={item.sha}
                    className="flex gap-4 p-4 rounded-lg border bg-slate-50/50 hover:bg-white transition-color"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-slate-900 line-clamp-1">
                        {item.commit.message}
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-sm text-slate-500">
                        <span>
                          {new Date(item.commit.author.date).toLocaleDateString(
                            "id-ID",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            },
                          )}
                        </span>
                        <span>•</span>
                        <a
                          href={item.html_url}
                          target="_blank"
                          className="hover:text-black underline decoration-dotted"
                        >
                          view code
                        </a>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground italic text-sm">
                  No recent commits found.
                </p>
              )}
            </div>
          </section>
        </div>

        {/* Sidebar Info - Updated with GitHub Data */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl border bg-slate-50/50 space-y-6">
            <div className="space-y-4">
              <h3 className="font-bold flex items-center gap-2 text-sm uppercase tracking-wider text-slate-500">
                <Cpu className="h-4 w-4" /> Project Links
              </h3>
              <div className="flex flex-col gap-2">
                {project.demoUrl && (
                  <Button asChild className="w-full justify-start shadow-sm">
                    <a
                      href={project.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Globe className="mr-2 h-4 w-4" /> Live Demo
                    </a>
                  </Button>
                )}
                {project.repoUrl && (
                  <Button
                    asChild
                    className="w-full justify-start"
                    variant="outline"
                  >
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <FaGithub className="mr-2 h-4 w-4" /> Source Code
                    </a>
                  </Button>
                )}
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <h3 className="font-bold flex items-center gap-2 text-sm uppercase tracking-wider text-slate-500">
                <Code2 className="h-4 w-4" /> Repository Stats
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Main Language</span>
                  <span className="text-foreground font-medium">
                    {githubData?.language || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Last Updated</span>
                  <span className="text-foreground font-medium">
                    {githubData
                      ? new Date(githubData.updated_at).toLocaleDateString(
                          "id-ID",
                        )
                      : "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Open Issues</span>
                  <span className="text-foreground font-medium">
                    {githubData?.open_issues_count ?? 0}
                  </span>
                </div>
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <h3 className="font-bold flex items-center gap-2 text-sm uppercase tracking-wider text-slate-500">
                <Calendar className="h-4 w-4" /> Meta Info
              </h3>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="flex justify-between">
                  <span>Created Date</span>
                  <span className="text-foreground font-medium">
                    {project.createdAt.toLocaleDateString("id-ID", {
                      year: "numeric",
                      month: "long",
                    })}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
