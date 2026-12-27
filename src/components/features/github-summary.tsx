import Link from "next/link";
import { Star, GitFork, Package, Clock } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatMonthYear } from "@/lib/format";

interface GithubSummaryProps {
  variant: "horizontal" | "card";
  syncedReposCount: number;
  totalStars: number;
  totalForks: number;
  topLanguages: string[];
  lastSyncedAt: Date | null;
  githubUrl?: string;
}

export function GithubSummary({
  variant,
  syncedReposCount,
  totalStars,
  totalForks,
  topLanguages,
  lastSyncedAt,
  githubUrl = "https://github.com/mdeaupu",
}: GithubSummaryProps) {
  if (variant === "horizontal") {
    return (
      <div className="rounded-2xl border bg-card p-6 md:p-8">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-foreground p-2">
              <FaGithub className="h-5 w-5 text-background" />
            </div>
            <div>
              <h2 className="text-xl font-bold">GitHub Activity</h2>
              <p className="text-sm text-muted-foreground">
                Synced from GitHub
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div>
            <div className="text-2xl font-bold">{syncedReposCount}</div>
            <div className="text-sm text-muted-foreground flex items-center gap-1">
              <Package className="h-3 w-3" />
              Repositories
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold">{totalStars}</div>
            <div className="text-sm text-muted-foreground flex items-center gap-1">
              <Star className="h-3 w-3" />
              Stars
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold">{totalForks}</div>
            <div className="text-sm text-muted-foreground flex items-center gap-1">
              <GitFork className="h-3 w-3" />
              Forks
            </div>
          </div>
          <div>
            <div className="text-sm font-medium line-clamp-2">
              {topLanguages.slice(0, 2).join(", ") || "N/A"}
            </div>
            <div className="text-sm text-muted-foreground">Top Languages</div>
          </div>
        </div>

        {lastSyncedAt && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
            <Clock className="h-3 w-3" />
            Last synced {formatMonthYear(lastSyncedAt)}
          </div>
        )}

        <Button asChild variant="outline" size="sm">
          <Link href={githubUrl} target="_blank" rel="noopener noreferrer">
            <FaGithub className="mr-2 h-4 w-4" />
            View GitHub Profile
          </Link>
        </Button>
      </div>
    );
  }

  // Card variant
  return (
    <div className="rounded-2xl border bg-card p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="rounded-full bg-foreground p-2">
          <FaGithub className="h-5 w-5 text-background" />
        </div>
        <div>
          <h3 className="font-bold">GitHub at a Glance</h3>
          <p className="text-xs text-muted-foreground">
            My public contributions and projects
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="text-center">
          <div className="text-xl font-bold">{syncedReposCount}</div>
          <div className="text-xs text-muted-foreground">Repositories</div>
        </div>
        <div className="text-center">
          <div className="text-xl font-bold">{totalStars}</div>
          <div className="text-xs text-muted-foreground">Stars</div>
        </div>
        <div className="text-center">
          <div className="text-xl font-bold">{totalForks}</div>
          <div className="text-xs text-muted-foreground">Forks</div>
        </div>
      </div>

      {topLanguages.length > 0 && (
        <div className="mb-4">
          <div className="flex flex-wrap gap-1.5">
            {topLanguages.slice(0, 3).map((lang) => (
              <Badge key={lang} variant="secondary" className="text-xs">
                {lang}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {lastSyncedAt && (
        <div className="text-xs text-muted-foreground mb-4">
          Last synced {formatMonthYear(lastSyncedAt)}
        </div>
      )}

      <Button asChild variant="default" size="sm" className="w-full">
        <Link href={githubUrl} target="_blank" rel="noopener noreferrer">
          <FaGithub className="mr-2 h-4 w-4" />
          View GitHub Profile
        </Link>
      </Button>
    </div>
  );
}
