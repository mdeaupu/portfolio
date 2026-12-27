"use client";

import { useState, useMemo } from "react";
import { Search, Star } from "lucide-react";
import { ProjectCard } from "./project-card";
import { GithubSummary } from "./github-summary";
import { formatProjectCategory } from "@/lib/format";

type Project = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string;
  imageUrl: string | null;
  techStack: string[];
  category: string;
  status: string;
  isFeatured: boolean;
};

interface ProjectFiltersProps {
  projects: Project[];
  githubStats: {
    syncedReposCount: number;
    totalStars: number;
    totalForks: number;
    topLanguages: string[];
    lastSyncedAt: Date | null;
  };
}

const CATEGORY_ORDER = [
  "WEB_DEVELOPMENT",
  "BACKEND",
  "FULL_STACK",
  "AI_ML",
  "ACADEMIC",
  "OPEN_SOURCE",
  "OTHER",
];

export function ProjectFilters({ projects, githubStats }: ProjectFiltersProps) {
  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Get unique categories that exist in projects
  const availableCategories = useMemo(() => {
    const cats = new Set(projects.map((p) => p.category));
    return CATEGORY_ORDER.filter((cat) => cats.has(cat));
  }, [projects]);

  const featuredProject = useMemo(() => {
    return projects.find((p) => p.isFeatured);
  }, [projects]);

  // Filter projects
  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      // Filter by category
      if (activeFilter === "Featured") {
        if (!project.isFeatured) return false;
      } else if (activeFilter !== "All") {
        if (project.category !== activeFilter) return false;
      }

      // Filter by search
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          project.title.toLowerCase().includes(query) ||
          project.description.toLowerCase().includes(query) ||
          project.techStack.some((tech) =>
            tech.toLowerCase().includes(query)
          )
        );
      }

      return true;
    });
  }, [projects, activeFilter, searchQuery]);

  const showSearch = projects.length >= 4;

  return (
    <div className="space-y-8">
      {/* Filter Bar */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveFilter("All")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeFilter === "All"
                ? "bg-primary text-primary-foreground"
                : "bg-muted hover:bg-muted/80"
            }`}
          >
            All Projects
          </button>
          
          <button
            onClick={() => setActiveFilter("Featured")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
              activeFilter === "Featured"
                ? "bg-primary text-primary-foreground"
                : "bg-muted hover:bg-muted/80"
            }`}
          >
            <Star className="h-3.5 w-3.5" />
            Featured
          </button>

          {availableCategories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveFilter(category)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeFilter === category
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted hover:bg-muted/80"
              }`}
            >
              {formatProjectCategory(category)}
            </button>
          ))}
        </div>

        {showSearch && (
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        )}
      </div>

      {/* Featured Project + GitHub Summary (only show when filter is "All" and featured exists) */}
      {activeFilter === "All" && featuredProject && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <ProjectCard
              slug={featuredProject.slug}
              title={featuredProject.title}
              subtitle={featuredProject.subtitle}
              description={featuredProject.description}
              imageUrl={featuredProject.imageUrl}
              techStack={featuredProject.techStack}
              isFeatured={featuredProject.isFeatured}
              status={featuredProject.status}
            />
          </div>
          <div>
            <GithubSummary variant="card" {...githubStats} />
          </div>
        </div>
      )}

      {/* Project Grid */}
      {filteredProjects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              slug={project.slug}
              title={project.title}
              subtitle={project.subtitle}
              description={project.description}
              imageUrl={project.imageUrl}
              techStack={project.techStack}
              isFeatured={project.isFeatured}
              status={project.status}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <p className="text-muted-foreground">
            No projects found matching your criteria.
          </p>
        </div>
      )}
    </div>
  );
}
