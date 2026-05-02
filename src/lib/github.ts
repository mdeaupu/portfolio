import { prisma } from "./prisma";

interface GitHubRepo {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  stargazers_count: number;
  language: string | null;
  updated_at: string;
  open_issues_count: number;
}

export interface GitHubCommit {
  sha: string;
  commit: {
    message: string;
    author: {
      name: string;
      date: string;
    };
  };
  html_url: string;
}

export async function getGithubStats(
  repoUrl: string | null,
): Promise<GitHubRepo | null> {
  if (!repoUrl) return null;

  const parts = repoUrl.replace(/\/$/, "").split("/");
  const owner = parts[parts.length - 2];
  const repo = parts[parts.length - 1];

  const res = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
    headers: {
      Authorization: `token ${process.env.GITHUB_ACCESS_TOKEN}`,
    },
    next: { revalidate: 0 }, // Ini cara paling ampuh di Next.js terbaru untuk mematikan cache total
    // atau next: { revalidate: 0 }
  });

  if (!res.ok) return null;
  return res.json();
}

export async function getRecentCommits(
  repoUrl: string | null,
): Promise<GitHubCommit[]> {
  if (!repoUrl) return [];

  const parts = repoUrl.replace(/\/$/, "").split("/");
  const owner = parts[parts.length - 2];
  const repo = parts[parts.length - 1];

  try {
    const res = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/commits?per_page=5`,
      {
        headers: {
          Authorization: `token ${process.env.GITHUB_ACCESS_TOKEN}`,
        },
        next: { revalidate: 0 },
      },
    );

    if (!res.ok) return [];
    return await res.json();
  } catch (error) {
    console.error("Error fetching commits:", error);
    return [];
  }
}

export async function getPortfolioProjects() {
  try {
    // 1. Ambil semua data project dari database Supabase
    const dbProjects = await prisma.project.findMany({
      orderBy: { createdAt: "desc" },
    });

    // 2. Ambil data dari GitHub untuk mendapatkan statistik terbaru (Stars/Language)
    const githubRes = await fetch(
      `https://api.github.com/users/USERNAME_ANDA/repos`,
      {
        headers: {
          Authorization: `token ${process.env.GITHUB_ACCESS_TOKEN}`,
        },
        next: { revalidate: 3600 },
      },
    );

    const githubRepos: GitHubRepo[] = githubRes.ok
      ? await githubRes.json()
      : [];

    dbProjects.map((project) => {
      // Sekarang 'repo' secara otomatis memiliki tipe GitHubRepo, bukan any
      const repoStats = githubRepos.find(
        (repo) => repo.html_url === project.repoUrl,
      );

      return {
        ...project,
        stars: repoStats?.stargazers_count || 0,
        mainLanguage: repoStats?.language || null,
      };
    });
  } catch (error) {
    console.error("Gagal memuat project:", error);
    return [];
  }
}
