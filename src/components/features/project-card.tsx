"use client";

import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { ProjectVisualFallback } from "./project-visual-fallback";
import { formatProjectStatus } from "@/lib/format";
import { getDisplaySummary, normalizeLanguage } from "@/lib/project-display";

interface ProjectCardProps {
  slug: string;
  title: string;
  subtitle?: string | null;
  description: string;
  imageUrl?: string | null;
  techStack: string[];
  isFeatured?: boolean;
  status?: string;
  category?: string | null;
  githubDescription?: string | null;
  githubPrimaryLanguage?: string | null;
  githubStars?: number | null;
  githubForks?: number | null;
  githubFullName?: string | null;
}

export function ProjectCard({
  slug,
  title,
  subtitle,
  description,
  imageUrl,
  techStack,
  isFeatured,
  status,
  category,
  githubDescription,
  githubPrimaryLanguage,
  githubStars,
  githubForks,
  githubFullName,
}: ProjectCardProps) {
  const displaySummary = getDisplaySummary({ description, githubDescription });
  const normalizedLanguage = normalizeLanguage(githubPrimaryLanguage);
  const normalizedTechStack = Array.from(
    new Set(
      techStack
        .map((tech) => normalizeLanguage(tech))
        .filter((tech): tech is string => tech !== null)
    )
  );

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty("--mouse-x", `${(x / rect.width) * 100}%`);
    el.style.setProperty("--mouse-y", `${(y / rect.height) * 100}%`);
  };

  return (
    <Link href={`/projects/${slug}`} className="group block h-full">
      <Card
        className="spotlight-card h-full transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/20 hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0"
        onPointerMove={handlePointerMove}
      >
        {/* Thumbnail */}
        <div className="relative aspect-video w-full overflow-hidden rounded-t-xl bg-surface-muted image-zoom-container">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={title}
              fill
              className="object-contain p-4 transition-transform duration-500 image-zoom"
            />
          ) : (
            <ProjectVisualFallback
              slug={slug}
              category={category}
              githubPrimaryLanguage={normalizedLanguage}
              githubStars={githubStars}
              githubForks={githubForks}
              summary={displaySummary}
              repoName={githubFullName}
            />
          )}
        </div>

        <CardHeader className="pb-3">
          <div className="flex items-start gap-2 mb-2">
            {isFeatured && (
              <Badge variant="default" className="text-xs">
                Featured
              </Badge>
            )}
            {status && (
              <Badge variant="outline" className="text-xs">
                {formatProjectStatus(status)}
              </Badge>
            )}
          </div>
          <h3 className="text-lg font-bold line-clamp-1 group-hover:text-accent transition-colors">
            {title}
          </h3>
          {subtitle && (
            <p className="text-sm text-muted-foreground line-clamp-1">
              {subtitle}
            </p>
          )}
        </CardHeader>

        {displaySummary && (
          <CardContent className="pb-3">
            <p className="text-sm text-muted-foreground line-clamp-2">
              {displaySummary}
            </p>
          </CardContent>
        )}

        <CardFooter>
          <div className="flex flex-wrap gap-1.5">
            {normalizedTechStack.slice(0, 4).map((tech) => (
              <Badge
                key={tech}
                variant="secondary"
                className="text-xs font-normal"
              >
                {tech}
              </Badge>
            ))}
            {normalizedTechStack.length > 4 && (
              <Badge variant="secondary" className="text-xs font-normal">
                +{normalizedTechStack.length - 4}
              </Badge>
            )}
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
