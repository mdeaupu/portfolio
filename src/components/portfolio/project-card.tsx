import * as React from "react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card"; // Sesuaikan path ini

interface ProjectProps {
  title: string;
  description: string;
  tags: string[];
  image?: string;
}

export function ProjectCard({ title, description, tags, image }: ProjectProps) {
  return (
    <Card className="h-full transition-all duration-300 group-hover:ring-foreground/30 group-hover:shadow-md">
      {/* Container Gambar */}
      <div className="relative aspect-video w-full overflow-hidden">
        {image ? (
          <Image
            src={image}
            alt={title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-muted text-muted-foreground text-xs">
            No Preview Available
          </div>
        )}
      </div>

      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {/* Menggunakan line-clamp agar deskripsi tidak merusak tinggi card */}
        <CardDescription className="line-clamp-2">
          {description}
        </CardDescription>
      </CardHeader>

      <CardContent className="grow">
        {/* Jika ingin menambah info tambahan bisa di sini */}
      </CardContent>

      <CardFooter className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <Badge
            key={tag}
            variant="secondary"
            className="rounded-md font-normal text-[10px]"
          >
            {tag}
          </Badge>
        ))}
      </CardFooter>
    </Card>
  );
}
