import { timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const GITHUB_API_BASE = "https://api.github.com";
const MAX_PAGES = 5;
const PER_PAGE = 100;
const DEFAULT_TOPIC = "portfolio";

interface GitHubRepoPayload {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  homepage: string | null;
  description: string | null;
  fork: boolean;
  private: boolean;
  archived: boolean;
  topics?: string[];
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  pushed_at: string | null;
}

type ProjectCategoryValue =
  | "WEB_DEVELOPMENT"
  | "BACKEND"
  | "FULL_STACK"
  | "AI_ML"
  | "ACADEMIC"
  | "OPEN_SOURCE"
  | "OTHER";

interface ExistingProject {
  id: string;
  slug: string;
  repoUrl: string | null;
  demoUrl: string | null;
  category: ProjectCategoryValue;
  isFeatured: boolean;
  isPublished: boolean;
  syncFromGithub: boolean;
  githubRepoId: string | null;
  githubFullName: string | null;
  githubDescription: string | null;
  githubStars: number;
  githubForks: number;
  githubPrimaryLanguage: string | null;
  githubTopics: string[];
  githubPushedAt: Date | null;
}

interface DesiredProjectFields {
  syncFromGithub: true;
  githubRepoId: string;
  githubFullName: string;
  githubDescription: string | null;
  githubStars: number;
  githubForks: number;
  githubPrimaryLanguage: string | null;
  githubTopics: string[];
  githubPushedAt: Date | null;
  isPublished: boolean;
  isFeatured: boolean;
  category: ProjectCategoryValue;
  demoUrl: string | null;
}

const CATEGORY_TOPIC_RULES: ReadonlyArray<{
  category: ProjectCategoryValue;
  topics: readonly string[];
}> = [
  { category: "FULL_STACK", topics: ["fullstack", "full-stack"] },
  {
    category: "WEB_DEVELOPMENT",
    topics: ["web", "web-development", "frontend", "front-end"],
  },
  { category: "OPEN_SOURCE", topics: ["opensource", "open-source"] },
  { category: "BACKEND", topics: ["backend", "back-end"] },
  {
    category: "AI_ML",
    topics: ["ai", "ai-ml", "machine-learning", "ml"],
  },
  { category: "ACADEMIC", topics: ["academic", "academia", "research"] },
  { category: "OTHER", topics: ["other"] },
];

function normalizeTopicList(topics: string[] | null | undefined): string[] {
  return [...(topics ?? [])]
    .map((repoTopic) => repoTopic.trim().toLowerCase())
    .filter(Boolean);
}

function normalizeTopics(topics: string[] | null | undefined): string {
  return JSON.stringify(normalizeTopicList(topics).sort());
}

function mapCategoryFromTopics(
  normalizedTopics: string[],
): ProjectCategoryValue | null {
  const topicSet = new Set(normalizedTopics);
  for (const rule of CATEGORY_TOPIC_RULES) {
    if (rule.topics.some((ruleTopic) => topicSet.has(ruleTopic))) {
      return rule.category;
    }
  }
  return null;
}

function normalizeText(value: string | null | undefined): string | null {
  if (value == null) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeTimestamp(value: Date | string | null | undefined): number | null {
  if (value == null || value === "") return null;
  const date = value instanceof Date ? value : new Date(value);
  const time = date.getTime();
  return Number.isNaN(time) ? null : time;
}

function buildDesiredFields(
  repo: GitHubRepoPayload,
  normalizedTopics: string[],
  portfolioTopic: string,
  existing?: ExistingProject,
): DesiredProjectFields {
  const eligibleForPublish = normalizedTopics.includes(portfolioTopic);
  const mappedCategory = mapCategoryFromTopics(normalizedTopics);
  const isManual = existing ? !existing.syncFromGithub : false;

  let isPublished: boolean;
  if (!existing) {
    isPublished = true;
  } else if (eligibleForPublish) {
    isPublished = true;
  } else if (existing.syncFromGithub) {
    isPublished = false;
  } else {
    isPublished = existing.isPublished;
  }

  return {
    syncFromGithub: true,
    githubRepoId: String(repo.id),
    githubFullName: repo.full_name,
    githubDescription: repo.description,
    githubStars: repo.stargazers_count,
    githubForks: repo.forks_count,
    githubPrimaryLanguage: repo.language,
    githubTopics: normalizedTopics,
    githubPushedAt: repo.pushed_at ? new Date(repo.pushed_at) : null,
    isPublished,
    isFeatured: isManual
      ? existing!.isFeatured
      : normalizedTopics.includes("featured"),
    category: mappedCategory ?? existing?.category ?? "OPEN_SOURCE",
    demoUrl: toHttpUrl(repo.homepage),
  };
}

function hasRepoChanges(
  existing: ExistingProject,
  desired: DesiredProjectFields,
): boolean {
  return (
    existing.syncFromGithub !== desired.syncFromGithub ||
    normalizeText(existing.githubRepoId) !==
      normalizeText(desired.githubRepoId) ||
    normalizeText(existing.githubFullName) !==
      normalizeText(desired.githubFullName) ||
    normalizeText(existing.githubDescription) !==
      normalizeText(desired.githubDescription) ||
    existing.githubStars !== desired.githubStars ||
    existing.githubForks !== desired.githubForks ||
    normalizeText(existing.githubPrimaryLanguage) !==
      normalizeText(desired.githubPrimaryLanguage) ||
    normalizeTopics(existing.githubTopics) !==
      normalizeTopics(desired.githubTopics) ||
    normalizeTimestamp(existing.githubPushedAt) !==
      normalizeTimestamp(desired.githubPushedAt) ||
    existing.isPublished !== desired.isPublished ||
    existing.isFeatured !== desired.isFeatured ||
    existing.category !== desired.category ||
    normalizeText(existing.demoUrl) !== normalizeText(desired.demoUrl)
  );
}

function normalizeRepoUrl(input: string | null | undefined): string | null {
  if (!input) return null;
  const url = input
    .trim()
    .toLowerCase()
    .replace(/\.git$/, "")
    .replace(/\/+$/, "");
  return url || null;
}

function toHttpUrl(input: string | null | undefined): string | null {
  const trimmed = input?.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return trimmed;
  } catch {
    return null;
  }
}

function slugifyName(name: string): string {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "repo";
}

function isAuthorized(request: Request, secret: string): boolean {
  const authHeader = request.headers.get("authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) return false;
  const provided = authHeader.slice("Bearer ".length).trim();
  const providedBuffer = Buffer.from(provided, "utf8");
  const secretBuffer = Buffer.from(secret, "utf8");
  return (
    providedBuffer.length === secretBuffer.length &&
    timingSafeEqual(providedBuffer, secretBuffer)
  );
}

export async function POST(request: Request): Promise<Response> {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    console.error("sync-github: CRON_SECRET is not set.");
    return Response.json(
      { ok: false, error: "Service unavailable." },
      { status: 503 },
    );
  }

  if (!isAuthorized(request, secret)) {
    return Response.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  }

  const force =
    new URL(request.url).searchParams.get("force")?.toLowerCase() === "true";
  const username = process.env.GITHUB_USERNAME?.trim() || "mdeaupu";
  const topic = (
    process.env.GITHUB_PORTFOLIO_TOPIC?.trim() || DEFAULT_TOPIC
  ).toLowerCase();
  const token = process.env.GITHUB_TOKEN?.trim();

  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "dezan-portfolio-sync",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let reposFetched = 0;
  let reposCreated = 0;
  let reposUpdated = 0;
  let reposUnpublished = 0;
  let reposUnchanged = 0;
  let reposSkipped = 0;
  const slugsToRevalidate: string[] = [];

  try {
    const repos: GitHubRepoPayload[] = [];
    let reposFetchComplete = false;
    for (let page = 1; page <= MAX_PAGES; page += 1) {
      const url = `${GITHUB_API_BASE}/users/${encodeURIComponent(username)}/repos?type=owner&sort=updated&per_page=${PER_PAGE}&page=${page}`;
      const res = await fetch(url, { headers, cache: "no-store" });
      if (!res.ok) {
        throw new Error(
          `GitHub API request failed: ${res.status} ${res.statusText}`,
        );
      }
      const data = (await res.json()) as GitHubRepoPayload[];
      repos.push(...data);
      if (data.length < PER_PAGE) {
        reposFetchComplete = true;
        break;
      }
    }
    reposFetched = repos.length;
    const canAutoUnpublish = reposFetchComplete && reposFetched > 0;

    const existingProjects: ExistingProject[] = await prisma.project.findMany({
      select: {
        id: true,
        slug: true,
        repoUrl: true,
        demoUrl: true,
        category: true,
        isFeatured: true,
        isPublished: true,
        syncFromGithub: true,
        githubRepoId: true,
        githubFullName: true,
        githubDescription: true,
        githubStars: true,
        githubForks: true,
        githubPrimaryLanguage: true,
        githubTopics: true,
        githubPushedAt: true,
      },
    });

    const byGithubRepoId = new Map<string, ExistingProject>();
    const byRepoUrl = new Map<string, ExistingProject>();
    for (const project of existingProjects) {
      if (project.githubRepoId) {
        byGithubRepoId.set(project.githubRepoId, project);
      }
      const normalized = normalizeRepoUrl(project.repoUrl);
      if (normalized && !byRepoUrl.has(normalized)) {
        byRepoUrl.set(normalized, project);
      }
    }

    const takenSlugs = new Set(existingProjects.map((project) => project.slug));
    const processedProjectIds = new Set<string>();

    for (const repo of repos) {
      if (repo.fork || repo.private) {
        reposSkipped += 1;
        continue;
      }

      const normalizedUrl = normalizeRepoUrl(repo.html_url);
      const matched =
        byGithubRepoId.get(String(repo.id)) ??
        (normalizedUrl ? byRepoUrl.get(normalizedUrl) : undefined);
      const repoTopics = normalizeTopicList(repo.topics);

      if (matched) {
        processedProjectIds.add(matched.id);
        const desired = buildDesiredFields(
          repo,
          repoTopics,
          topic,
          matched,
        );
        if (
          !canAutoUnpublish &&
          matched.isPublished &&
          !desired.isPublished
        ) {
          desired.isPublished = true;
        }
        const willUnpublish =
          matched.syncFromGithub &&
          matched.isPublished &&
          !desired.isPublished;
        const metadataChanges = hasRepoChanges(matched, {
          ...desired,
          isPublished: matched.isPublished,
        });

        if (!force && !hasRepoChanges(matched, desired)) {
          reposUnchanged += 1;
          continue;
        }

        await prisma.project.update({
          where: { id: matched.id },
          data: {
            ...desired,
            githubSyncedAt: new Date(),
          },
        });

        if (willUnpublish) {
          reposUnpublished += 1;
          if (force || metadataChanges) {
            reposUpdated += 1;
          }
        } else {
          reposUpdated += 1;
        }

        if (matched.isPublished || desired.isPublished) {
          slugsToRevalidate.push(matched.slug);
        }
        continue;
      }

      if (repo.archived) {
        reposSkipped += 1;
        continue;
      }

      if (!repoTopics.includes(topic)) {
        reposSkipped += 1;
        continue;
      }

      const baseSlug = slugifyName(repo.name);
      const slug = takenSlugs.has(baseSlug)
        ? `${baseSlug}-${repo.id}`
        : baseSlug;
      takenSlugs.add(slug);

      const desired = buildDesiredFields(repo, repoTopics, topic);
      await prisma.project.create({
        data: {
          slug,
          title: repo.name,
          description: repo.description?.trim() || "Draft imported from GitHub.",
          repoUrl: repo.html_url,
          techStack: repo.language ? [repo.language] : [],
          status: "IN_PROGRESS",
          ...desired,
          githubSyncedAt: new Date(),
        },
      });
      reposCreated += 1;
      if (desired.isPublished) {
        slugsToRevalidate.push(slug);
      }
    }

    if (!canAutoUnpublish && reposFetched > 0) {
      console.warn(
        "sync-github: skipping auto-unpublish because GitHub repo list may be incomplete.",
      );
    }

    if (canAutoUnpublish) {
      for (const project of existingProjects) {
        if (
          !project.syncFromGithub ||
          !project.isPublished ||
          processedProjectIds.has(project.id)
        ) {
          continue;
        }

        await prisma.project.update({
          where: { id: project.id },
          data: { isPublished: false },
        });
        reposUnpublished += 1;
        slugsToRevalidate.push(project.slug);
      }
    }

    if (
      reposCreated === 0 &&
      reposUpdated === 0 &&
      reposUnpublished === 0
    ) {
      console.log(
        `sync-github skipped: no changes detected (checked ${reposFetched} repos)`,
      );
      return Response.json(
        {
          status: "skipped",
          reason: "No changes detected",
          checked: reposFetched,
        },
        { status: 200 },
      );
    }

    const syncedAt = new Date();
    await prisma.syncLog.create({
      data: {
        source: "github",
        status: "SUCCESS",
        reposFetched,
        reposCreated,
        reposUpdated: reposUpdated + reposUnpublished,
        reposSkipped,
        ranAt: syncedAt,
      },
    });

    revalidatePath("/");
    revalidatePath("/about");
    revalidatePath("/projects");
    revalidatePath("/sitemap.xml");
    for (const slug of slugsToRevalidate) {
      revalidatePath(`/projects/${slug}`);
    }

    return Response.json({
      status: "synced",
      created: reposCreated,
      updated: reposUpdated,
      unpublished: reposUnpublished,
      unchanged: reposUnchanged,
      skipped: reposSkipped,
      checked: reposFetched,
      syncedAt: syncedAt.toISOString(),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown sync error.";
    console.error("sync-github failed:", error);
    try {
      await prisma.syncLog.create({
        data: {
          source: "github",
          status: "FAILED",
          reposFetched,
          reposCreated,
          reposUpdated,
          reposSkipped,
          errorMessage: message.slice(0, 500),
        },
      });
    } catch (logError) {
      console.error("Failed to write SyncLog:", logError);
    }
    return Response.json(
      { ok: false, error: "Sync failed." },
      { status: 500 },
    );
  }
}
