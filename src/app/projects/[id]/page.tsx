import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Globe, Calendar, Cpu } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // Await params-nya dulu di sini
  const { id } = await params;

  const project = await prisma.project.findUnique({
    where: { id: id }, // Gunakan id yang sudah di-await
  });

  if (!project) {
    notFound();
  }

  if (!project) {
    notFound();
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
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
            {project.title}
          </h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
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
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          <section>
            <h2 className="text-2xl font-bold mb-4">About the Project</h2>
            <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed">
              {/* Jika anda menggunakan Markdown, anda bisa menggunakan react-markdown di sini */}
              {project.content ||
                "No detailed information provided for this project."}
            </div>
          </section>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl border bg-slate-50/50 space-y-6">
            <div className="space-y-4">
              <h3 className="font-bold flex items-center gap-2">
                <Cpu className="h-4 w-4" /> Project Links
              </h3>
              <div className="flex flex-col gap-2">
                {project.demoUrl && (
                  <Button
                    asChild
                    className="w-full justify-start"
                    variant="default"
                  >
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
              <h3 className="font-bold flex items-center gap-2">
                <Calendar className="h-4 w-4" /> Meta Info
              </h3>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="flex justify-between">
                  <span>Category</span>
                  <span className="text-foreground font-medium">
                    Web Development
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Created</span>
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
