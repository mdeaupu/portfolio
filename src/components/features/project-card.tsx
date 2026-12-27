import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { FolderGit2 } from "lucide-react";
import { formatProjectStatus } from "@/lib/format";

interface ProjectCardProps {
  slug: string;
  title: string;
  subtitle?: string | null;
  description: string;
  imageUrl?: string | null;
  techStack: string[];
  isFeatured?: boolean;
  status?: string;
  category?: string;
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
}: ProjectCardProps) {
  // Create clean monochrome fallback with monogram
  const getMonogram = (text: string) => {
    return text
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Link href={`/projects/${slug}`} className="group block h-full">
      <Card className="h-full transition-all duration-300 hover:shadow-lg hover:border-foreground/20">
        {/* Thumbnail */}
        <div className="relative aspect-video w-full overflow-hidden rounded-t-2xl bg-muted">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-muted to-muted/50">
              <FolderGit2 className="h-12 w-12 text-muted-foreground/40 mb-2" />
              <div className="text-2xl font-bold text-muted-foreground/60 tracking-tight">
                {getMonogram(title)}
              </div>
            </div>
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
          <h3 className="text-lg font-bold line-clamp-1 group-hover:text-primary transition-colors">
            {title}
          </h3>
          {subtitle && (
            <p className="text-sm text-muted-foreground line-clamp-1">
              {subtitle}
            </p>
          )}
        </CardHeader>

        <CardContent className="pb-3">
          <p className="text-sm text-muted-foreground line-clamp-2">
            {description}
          </p>
        </CardContent>

        <CardFooter>
          <div className="flex flex-wrap gap-1.5">
            {techStack.slice(0, 4).map((tech) => (
              <Badge
                key={tech}
                variant="secondary"
                className="text-xs font-normal"
              >
                {tech}
              </Badge>
            ))}
            {techStack.length > 4 && (
              <Badge variant="secondary" className="text-xs font-normal">
                +{techStack.length - 4}
              </Badge>
            )}
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
