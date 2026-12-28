"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  ArrowDown,
  ArrowUp,
  CornerDownLeft,
  Terminal,
  X,
} from "lucide-react";
import { formatProjectCategory } from "@/lib/format";
import { normalizeLanguage } from "@/lib/project-display";
import { cn } from "@/lib/utils";

export const COMMAND_SHELL_OPEN_EVENT = "dezan:open-command-shell";

export interface ShellProject {
  slug: string;
  title: string;
  githubPrimaryLanguage: string | null;
  category: string;
}

interface CommandShellProps {
  projects: ShellProject[];
}

const NAV_ITEMS = [
  { name: "home", href: "/", label: "Home" },
  { name: "about", href: "/about", label: "About" },
  { name: "experience", href: "/experience", label: "Experience" },
  { name: "education", href: "/education", label: "Education" },
  { name: "certifications", href: "/certifications", label: "Certifications" },
  { name: "projects", href: "/projects", label: "Projects" },
  { name: "resume", href: "/resume", label: "Resume" },
  { name: "contact", href: "/contact", label: "Contact" },
] as const;

const LANGUAGE_FLAGS: Record<string, string> = {
  typescript: "ts",
  javascript: "js",
  python: "py",
  go: "go",
  "c++": "cpp",
  "c#": "csharp",
  php: "php",
  java: "java",
  kotlin: "kotlin",
  rust: "rust",
  ruby: "ruby",
  swift: "swift",
  dart: "dart",
  c: "c",
  html: "html",
  css: "css",
  scss: "scss",
  shell: "shell",
  bash: "bash",
  sql: "sql",
  lua: "lua",
  r: "r",
  scala: "scala",
  elixir: "elixir",
  haskell: "haskell",
  perl: "perl",
};

const LANGUAGE_ALIASES: Record<string, string[]> = {
  ts: ["typescript"],
  typescript: ["typescript"],
  js: ["javascript"],
  javascript: ["javascript"],
  py: ["python"],
  python: ["python"],
  go: ["go"],
  golang: ["go"],
  cpp: ["c++"],
  "c++": ["c++"],
  cs: ["c#"],
  csharp: ["c#"],
  "c#": ["c#"],
  php: ["php"],
  blade: ["php"],
  java: ["java"],
  kotlin: ["kotlin"],
  rust: ["rust"],
  ruby: ["ruby"],
  swift: ["swift"],
  dart: ["dart"],
  c: ["c"],
  html: ["html"],
  css: ["css"],
  scss: ["scss"],
  shell: ["shell"],
  bash: ["bash"],
  sql: ["sql"],
  lua: ["lua"],
  r: ["r"],
  scala: ["scala"],
  elixir: ["elixir"],
  haskell: ["haskell"],
  perl: ["perl"],
};

function toLanguageFlag(language: string): string {
  const lower = language.trim().toLowerCase();
  return (
    LANGUAGE_FLAGS[lower] ??
    (lower.replace(/[^a-z0-9+#]+/g, "-").replace(/^-+|-+$/g, "") || lower)
  );
}

type Suggestion = {
  id: string;
  label: string;
  hint: string;
  kind: "command" | "nav" | "project";
  keywords?: string;
};

interface ShellHistoryEntry {
  id: number;
  kind: "input" | "output" | "error";
  text?: string;
  lines?: string[];
  projects?: ShellProject[];
  links?: { label: string; href: string }[];
}

export function CommandShell({ projects }: CommandShellProps) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [history, setHistory] = useState<ShellHistoryEntry[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const historyRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const idRef = useRef(0);

  const addEntry = useCallback((entry: Omit<ShellHistoryEntry, "id">) => {
    idRef.current += 1;
    const id = idRef.current;
    setHistory((prev) => [...prev, { ...entry, id }]);
  }, []);

  const closeShell = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);

    const trigger = triggerRef.current;
    window.setTimeout(() => {
      if (trigger && document.contains(trigger)) {
        trigger.focus();
      }
    }, 0);
  }, []);

  const openShell = useCallback(
    (trigger?: HTMLElement | null) => {
      if (open) {
        inputRef.current?.focus();
        return;
      }

      const activeElement = document.activeElement;
      if (trigger) {
        triggerRef.current = trigger;
      } else if (
        activeElement instanceof HTMLElement &&
        activeElement !== document.body
      ) {
        triggerRef.current = activeElement;
      } else {
        triggerRef.current = null;
      }

      setQuery("");
      setActiveIndex(0);
      setOpen(true);
    },
    [open]
  );

  // Global Ctrl+K / Cmd+K shortcut and Escape to close.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();

      if ((event.ctrlKey || event.metaKey) && key === "k") {
        event.preventDefault();
        if (open) {
          closeShell();
        } else {
          openShell();
        }
        return;
      }

      if (event.key === "Escape" && open) {
        event.preventDefault();
        closeShell();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closeShell, open, openShell]);

  // Navbar trigger event.
  useEffect(() => {
    const handleOpenEvent = (event: Event) => {
      const detail = (event as CustomEvent<{ trigger?: HTMLElement | null }>)
        .detail;
      openShell(detail?.trigger ?? null);
    };
    window.addEventListener(COMMAND_SHELL_OPEN_EVENT, handleOpenEvent);
    return () =>
      window.removeEventListener(COMMAND_SHELL_OPEN_EVENT, handleOpenEvent);
  }, [openShell]);

  // Lock page scroll and focus the input while open.
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    return () => {
      document.body.style.overflow = previousOverflow;
      window.cancelAnimationFrame(frame);
    };
  }, [open]);

  // Keep the latest output visible.
  useEffect(() => {
    if (!open) return;
    const container = historyRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [history, open]);

  const stackLanguages = useMemo(() => {
    const map = new Map<string, { flag: string; label: string }>();

    projects.forEach((project) => {
      const language = normalizeLanguage(project.githubPrimaryLanguage);
      if (!language) return;

      const flag = toLanguageFlag(language);
      if (!map.has(flag)) {
        map.set(flag, { flag, label: language });
      }
    });

    return Array.from(map.values()).sort((a, b) =>
      a.label.localeCompare(b.label)
    );
  }, [projects]);

  const suggestions = useMemo<Suggestion[]>(() => {
    const q = query.trim().toLowerCase();

    if (/^open(?:\s+|$)/.test(q)) {
      const rest = q.replace(/^open(?:\s+|$)/, "").trim();

      return projects
        .filter((project) => {
          if (!rest) return true;

          const language =
            normalizeLanguage(project.githubPrimaryLanguage)?.toLowerCase() ??
            "";
          return (
            project.slug.toLowerCase().includes(rest) ||
            project.title.toLowerCase().includes(rest) ||
            language.includes(rest)
          );
        })
        .map<Suggestion>((project) => {
          const language = normalizeLanguage(project.githubPrimaryLanguage);
          return {
            id: `project:${project.slug}`,
            label: `open ${project.slug}`,
            hint: `${project.title} · ${formatProjectCategory(
              project.category
            )}${language ? ` · ${language}` : ""}`,
            kind: "project" as const,
          };
        });
    }

    const pool: Suggestion[] = [];

    NAV_ITEMS.forEach((item) => {
      pool.push({
        id: `nav:${item.name}`,
        label: item.name,
        hint: `${item.label} · ${item.href}`,
        kind: "nav",
        keywords: `${item.label} navigate go page`,
      });
    });

    pool.push(
      {
        id: "cmd:help",
        label: "help",
        hint: "Show available commands",
        kind: "command",
        keywords: "commands manual",
      },
      {
        id: "cmd:whoami",
        label: "whoami",
        hint: "Profile summary",
        kind: "command",
        keywords: "profile about me",
      },
      {
        id: "cmd:ls",
        label: "ls projects",
        hint: "List published projects",
        kind: "command",
        keywords: "list directory",
      },
      {
        id: "cmd:open",
        label: "open",
        hint: "Open a project by slug",
        kind: "command",
        keywords: "project slug page",
      },
      ...stackLanguages.map(({ flag, label }) => ({
        id: `cmd:stack:${flag}`,
        label: `stack --lang=${flag}`,
        hint: `Projects in ${label}`,
        kind: "command" as const,
        keywords: `stack language ${label}`,
      })),
      {
        id: "cmd:theme",
        label: "theme",
        hint: "Toggle light / dark theme",
        kind: "command",
        keywords: "dark light mode toggle",
      },
      {
        id: "cmd:theme-light",
        label: "theme light",
        hint: "Set light theme",
        kind: "command",
        keywords: "mode",
      },
      {
        id: "cmd:theme-dark",
        label: "theme dark",
        hint: "Set dark theme",
        kind: "command",
        keywords: "mode",
      },
      {
        id: "cmd:clear",
        label: "clear",
        hint: "Clear shell history",
        kind: "command",
        keywords: "reset clean",
      }
    );

    if (!q) {
      return pool;
    }

    const matches = pool.filter((suggestion) => {
      const label = suggestion.label.toLowerCase();
      return (
        label.startsWith(q) ||
        label.includes(q) ||
        (suggestion.keywords?.toLowerCase().includes(q) ?? false)
      );
    });

    matches.sort((a, b) => {
      const aStarts = a.label.toLowerCase().startsWith(q) ? 0 : 1;
      const bStarts = b.label.toLowerCase().startsWith(q) ? 0 : 1;
      return aStarts - bStarts;
    });

    const projectMatches = projects
      .filter(
        (project) =>
          project.slug.toLowerCase().includes(q) ||
          project.title.toLowerCase().includes(q)
      )
      .map<Suggestion>((project) => {
        const language = normalizeLanguage(project.githubPrimaryLanguage);
        return {
          id: `project:${project.slug}`,
          label: `open ${project.slug}`,
          hint: `${project.title}${language ? ` · ${language}` : ""}`,
          kind: "project",
        };
      });

    const seen = new Set(matches.map((suggestion) => suggestion.label));
    const combined = [
      ...matches,
      ...projectMatches.filter((suggestion) => !seen.has(suggestion.label)),
    ];

    return combined.slice(0, 12);
  }, [projects, query, stackLanguages]);

  const safeActiveIndex =
    suggestions.length > 0
      ? Math.min(activeIndex, suggestions.length - 1)
      : -1;

  const navigateTo = (href: string) => {
    closeShell();
    router.push(href);
  };

  const executeCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    const lower = trimmed.toLowerCase();

    if (lower === "clear") {
      setHistory([]);
      setQuery("");
      setActiveIndex(0);
      return;
    }

    addEntry({ kind: "input", text: trimmed });
    setQuery("");
    setActiveIndex(0);

    const tokens = trimmed.split(/\s+/);
    const command = tokens[0].toLowerCase();
    const args = tokens.slice(1);

    const navItem = NAV_ITEMS.find((item) => item.name === command);
    if (navItem) {
      addEntry({
        kind: "output",
        lines: [`Navigating to ${navItem.href} (${navItem.label})...`],
      });
      navigateTo(navItem.href);
      return;
    }

    if (command === "help") {
      addEntry({
        kind: "output",
        lines: [
          "Available commands",
          "  help                     Show this command list",
          "  whoami                   Profile summary",
          "  ls projects              List published projects",
          "  open <slug>              Open a project by slug",
          "  stack --lang=<lang>      Filter projects by language (php, ts, go, py, cpp)",
          "  theme [light|dark]       Toggle or set the color theme",
          "  clear                    Clear shell history",
          "",
          "Quick navigation",
          "  home  about  experience  education  certifications  projects  resume  contact",
        ],
      });
      return;
    }

    if (command === "whoami") {
      addEntry({
        kind: "output",
        lines: [
          "M. Dezan Audiza Putra (mdeaupu)",
          "Informatics Engineering / Software & AI Engineering",
          "West Java, Indonesia",
        ],
      });
      return;
    }

    if (command === "ls") {
      const target = args[0]?.toLowerCase();

      if (!target || target === "projects") {
        addEntry({
          kind: "output",
          lines: [
            projects.length > 0
              ? `${projects.length} published ${
                  projects.length === 1 ? "project" : "projects"
                } — click a project or press Enter on a suggestion to open it:`
              : "No published projects yet.",
          ],
          projects: projects.length > 0 ? projects : undefined,
        });
      } else {
        addEntry({
          kind: "error",
          lines: [`ls: cannot access '${args[0]}': No such directory`],
        });
      }
      return;
    }

    if (command === "stack") {
      let rawLanguage = "";

      for (let i = 0; i < args.length; i += 1) {
        const arg = args[i];
        if (arg.toLowerCase().startsWith("--lang=")) {
          rawLanguage = arg.slice("--lang=".length);
          break;
        }
        if (arg.toLowerCase() === "--lang") {
          rawLanguage = args[i + 1] ?? "";
          break;
        }
      }

      rawLanguage = rawLanguage.trim();

      if (!rawLanguage) {
        addEntry({
          kind: "error",
          lines: ["usage: stack --lang=<lang>", "example: stack --lang=php"],
        });
        return;
      }

      const key = rawLanguage.toLowerCase();
      const candidates = LANGUAGE_ALIASES[key] ?? [key];
      const matched = projects.filter((project) => {
        const language =
          normalizeLanguage(project.githubPrimaryLanguage)?.toLowerCase() ??
          "";
        return language ? candidates.includes(language) : false;
      });

      if (matched.length === 0) {
        addEntry({
          kind: "error",
          lines: [`No published projects found for language "${rawLanguage}".`],
          links: [{ label: "Browse all projects", href: "/projects" }],
        });
        return;
      }

      const languageLabel =
        normalizeLanguage(matched[0]?.githubPrimaryLanguage) ?? rawLanguage;

      addEntry({
        kind: "output",
        lines: [
          `stack --lang=${rawLanguage} → ${languageLabel} (${
            matched.length
          } ${matched.length === 1 ? "project" : "projects"})`,
        ],
        projects: matched,
        links: [{ label: "Open /projects", href: "/projects" }],
      });
      return;
    }

    if (command === "open") {
      const slugArg = args[0];

      if (!slugArg) {
        addEntry({
          kind: "error",
          lines: ["usage: open <slug>", "tip: run ls projects to see slugs"],
        });
        return;
      }

      const project = projects.find(
        (item) => item.slug.toLowerCase() === slugArg.toLowerCase()
      );

      if (!project) {
        addEntry({
          kind: "error",
          lines: [
            `Project "${slugArg}" not found.`,
            'Try "ls projects" to see published slugs.',
          ],
        });
        return;
      }

      addEntry({
        kind: "output",
        lines: [`Opening /projects/${project.slug} (${project.title})...`],
      });
      navigateTo(`/projects/${project.slug}`);
      return;
    }

    if (command === "theme") {
      const desired = args[0]?.toLowerCase();
      const current = resolvedTheme === "dark" ? "dark" : "light";
      let next: "light" | "dark";

      if (!desired) {
        next = current === "dark" ? "light" : "dark";
      } else if (desired === "light" || desired === "dark") {
        next = desired;
      } else {
        addEntry({
          kind: "error",
          lines: ["usage: theme [light|dark]"],
        });
        return;
      }

      setTheme(next);
      addEntry({
        kind: "output",
        lines: [`Theme set to ${next}.`],
      });
      return;
    }

    addEntry({
      kind: "error",
      lines: [
        `command not found: ${command}`,
        'Type "help" to see available commands.',
      ],
    });
  };

  const selectSuggestion = (suggestion: Suggestion) => {
    executeCommand(suggestion.label);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    const active = suggestions[safeActiveIndex];
    if (active) {
      selectSuggestion(active);
    } else {
      executeCommand(trimmed);
    }
  };

  const handleInputKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === "ArrowDown") {
      if (suggestions.length === 0) return;
      event.preventDefault();
      setActiveIndex((safeActiveIndex + 1) % suggestions.length);
      return;
    }

    if (event.key === "ArrowUp") {
      if (suggestions.length === 0) return;
      event.preventDefault();
      setActiveIndex(
        (safeActiveIndex - 1 + suggestions.length) % suggestions.length
      );
      return;
    }

    if (event.key === "Tab") {
      const active = suggestions[safeActiveIndex];
      if (!active) return;
      event.preventDefault();
      setQuery(active.label);
      setActiveIndex(0);
    }
  };

  if (!open) return null;

  const activeOptionId =
    safeActiveIndex >= 0 ? `command-shell-option-${safeActiveIndex}` : undefined;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-black/45 px-3 pt-[8vh] pb-4 sm:px-6 sm:pt-[12vh] motion-safe:animate-[shell-backdrop-enter_140ms_ease-out]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          closeShell();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Interactive command shell"
        className="terminal-window flex max-h-[85vh] w-full max-w-2xl min-w-0 flex-col rounded-2xl border-border-strong bg-surface-elevated font-mono text-foreground shadow-2xl motion-safe:animate-[shell-panel-enter_160ms_ease-out]"
      >
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border bg-surface-muted px-3 py-2 sm:px-4">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex shrink-0 gap-1.5" aria-hidden="true">
              <span className="h-2 w-2 rounded-full bg-accent/70" />
              <span className="h-2 w-2 rounded-full bg-accent/40" />
              <span className="h-2 w-2 rounded-full bg-border-strong" />
            </span>
            <Terminal
              className="h-3.5 w-3.5 shrink-0 text-accent"
              aria-hidden="true"
            />
            <span className="truncate text-[11px] text-foreground-muted sm:text-xs">
              mdeaupu@dezan:~$ ./shell
            </span>
          </div>
          <button
            type="button"
            onClick={closeShell}
            aria-label="Close command shell"
            title="Close (Esc)"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-foreground-muted transition-colors hover:bg-accent-soft hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div
          ref={historyRef}
          role="log"
          aria-live="polite"
          aria-relevant="additions"
          className="min-h-[96px] flex-1 space-y-3 overflow-y-auto px-3.5 py-3 sm:px-4 sm:py-4"
        >
          <div className="space-y-1 text-[11px] leading-relaxed text-foreground-muted sm:text-xs">
            <p>
              <span className="text-accent">$</span> welcome to dezan.dev shell
            </p>
            <p className="pl-4">
              type <span className="text-foreground">&quot;help&quot;</span> to
              explore commands, or pick a suggestion below.
            </p>
          </div>

          {history.map((entry) => {
            if (entry.kind === "input") {
              return (
                <div
                  key={`entry-input-${entry.id}`}
                  className="flex min-w-0 items-start gap-2 text-xs sm:text-[13px]"
                >
                  <span className="shrink-0 text-accent">$</span>
                  <span className="min-w-0 break-all text-foreground">
                    {entry.text}
                  </span>
                </div>
              );
            }

            return (
              <div
                key={`entry-${entry.kind}-${entry.id}`}
                className="min-w-0 space-y-2 pl-4"
              >
                {entry.lines && entry.lines.length > 0 && (
                  <div
                    className={cn(
                      "space-y-0.5 text-[11px] leading-relaxed sm:text-xs",
                      entry.kind === "error"
                        ? "text-danger"
                        : "text-foreground-secondary"
                    )}
                  >
                    {entry.lines.map((line, lineIndex) => (
                      <p
                        key={`line-${entry.id}-${lineIndex}`}
                        className="whitespace-pre-wrap break-words"
                      >
                        {line}
                      </p>
                    ))}
                  </div>
                )}

                {entry.projects && entry.projects.length > 0 && (
                  <ul className="space-y-1">
                    {entry.projects.map((project) => {
                      const language = normalizeLanguage(
                        project.githubPrimaryLanguage
                      );
                      return (
                        <li
                          key={`project-${project.slug}`}
                          className="min-w-0"
                        >
                          <Link
                            href={`/projects/${project.slug}`}
                            onClick={closeShell}
                            className="group flex min-w-0 items-center justify-between gap-2 rounded-md border border-border bg-surface px-2.5 py-2 text-[11px] transition-colors hover:border-accent/50 hover:bg-accent-soft/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-xs motion-reduce:transition-none"
                          >
                            <span className="min-w-0 truncate">
                              <span className="text-accent">›</span>{" "}
                              <span className="text-foreground group-hover:text-accent">
                                {project.title}
                              </span>{" "}
                              <span className="text-foreground-muted">
                                /{project.slug}
                              </span>
                            </span>
                            <span className="shrink-0 text-[10px] text-foreground-muted">
                              {language ?? formatProjectCategory(project.category)}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}

                {entry.links && entry.links.length > 0 && (
                  <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] sm:text-xs">
                    {entry.links.map((link) => (
                      <Link
                        key={`link-${link.href}`}
                        href={link.href}
                        onClick={closeShell}
                        className="text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {link.label} →
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="shrink-0 border-t border-border bg-surface">
          <div
            id="command-shell-suggestions"
            role="listbox"
            aria-label="Command suggestions"
            className="max-h-40 overflow-y-auto border-b border-border sm:max-h-48"
          >
            {suggestions.length > 0 ? (
              suggestions.map((suggestion, index) => {
                const isActive = index === safeActiveIndex;
                return (
                  <button
                    key={`suggestion-${suggestion.id}`}
                    id={`command-shell-option-${index}`}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => selectSuggestion(suggestion)}
                    className={cn(
                      "flex min-h-9 w-full min-w-0 items-center gap-2 px-3.5 py-2 text-left font-mono text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-4 sm:text-xs motion-reduce:transition-none",
                      isActive
                        ? "bg-accent-soft text-foreground"
                        : "text-foreground-secondary hover:bg-surface-muted"
                    )}
                  >
                    <span
                      className={cn(
                        "shrink-0",
                        suggestion.kind === "nav"
                          ? "text-foreground-muted"
                          : "text-accent"
                      )}
                      aria-hidden="true"
                    >
                      {suggestion.kind === "nav"
                        ? "→"
                        : suggestion.kind === "project"
                        ? "›"
                        : "$"}
                    </span>
                    <span className="min-w-0 truncate text-foreground">
                      {suggestion.label}
                    </span>
                    <span className="ml-auto hidden min-w-0 truncate text-[10px] text-foreground-muted sm:block">
                      {suggestion.hint}
                    </span>
                  </button>
                );
              })
            ) : (
              <p className="px-3.5 py-2.5 text-[11px] text-foreground-muted sm:px-4">
                {query.trim()
                  ? "No matching suggestions — press Enter to run the command."
                  : "Type a command or choose a page."}
              </p>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 px-3.5 py-2.5 sm:px-4"
          >
            <span className="shrink-0 text-xs text-accent sm:text-sm" aria-hidden="true">
              $
            </span>
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={handleInputKeyDown}
              role="combobox"
              aria-label="Command input"
              aria-expanded={suggestions.length > 0}
              aria-controls="command-shell-suggestions"
              aria-autocomplete="list"
              aria-activedescendant={activeOptionId}
              placeholder="Type a command or page..."
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              className="min-h-9 min-w-0 flex-1 bg-transparent font-mono text-xs text-foreground placeholder:text-foreground-muted focus:outline-none sm:text-sm"
            />
            <div className="hidden shrink-0 items-center gap-1.5 text-[10px] text-foreground-muted md:flex">
              <span className="inline-flex items-center gap-1 rounded border border-border bg-surface-muted px-1.5 py-0.5">
                <ArrowUp className="h-2.5 w-2.5" aria-hidden="true" />
                <ArrowDown className="h-2.5 w-2.5" aria-hidden="true" />
              </span>
              <span className="inline-flex items-center gap-1 rounded border border-border bg-surface-muted px-1.5 py-0.5">
                <CornerDownLeft className="h-2.5 w-2.5" aria-hidden="true" />
                Enter
              </span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
