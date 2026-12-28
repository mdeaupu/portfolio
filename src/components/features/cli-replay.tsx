"use client";

import { useState } from "react";
import { Terminal } from "lucide-react";
import { cn } from "@/lib/utils";

interface CliReplayTab {
  id: string;
  label: string;
  command: string;
  lines: string[];
}

interface CliReplayConfig {
  title: string;
  tabs: CliReplayTab[];
}

const CLI_REPLAY_CONFIG: Record<string, CliReplayConfig> = {
  gitveyra: {
    title: "gitveyra — repository activity summary",
    tabs: [
      {
        id: "summary",
        label: "summary",
        command: "gitveyra summary",
        lines: [
          "repository : mdeaupu/gitveyra",
          "branch     : main",
          "status     : working tree clean",
          "languages  : TypeScript, JavaScript",
          "note       : sample output for preview",
        ],
      },
      {
        id: "activity",
        label: "activity",
        command: "gitveyra activity --days 30",
        lines: [
          "last 30 days (sample)",
          "  Mon  feat: add report command        +86 -12",
          "  Wed  refactor: simplify activity API +41 -18",
          "  Fri  docs: update CLI usage guide     +22 -4",
          "  total: 3 recent sample entries",
        ],
      },
      {
        id: "report",
        label: "report",
        command: "gitveyra report --format markdown",
        lines: [
          "# GitVeyra Weekly Report (sample)",
          "",
          "## Highlights",
          "- Summarized recent commit activity",
          "- Exported a Markdown report",
          "",
          "## Next",
          "- Expand test coverage for report output",
        ],
      },
      {
        id: "help",
        label: "help",
        command: "gitveyra --help",
        lines: [
          "Usage: gitveyra <command> [options]",
          "",
          "Commands:",
          "  summary     Show repository overview",
          "  activity    Summarize recent commit activity",
          "  report      Generate a Markdown report",
          "  help        Show this help message",
        ],
      },
    ],
  },
  privora: {
    title: "privora — local checks & container preview",
    tabs: [
      {
        id: "status",
        label: "status",
        command: "privora status",
        lines: [
          "runtime     : local",
          "profile     : privacy checks enabled",
          "checks      : 12 passed (sample)",
          "warnings    : 0",
          "status      : ready",
        ],
      },
      {
        id: "pytest",
        label: "pytest",
        command: "pytest -q",
        lines: [
          ".............                                            [100%]",
          "13 passed in 0.42s (sample run)",
        ],
      },
      {
        id: "compose",
        label: "compose",
        command: "docker compose up --build",
        lines: [
          "[+] Building 4/4 services (sample)",
          "[+] Container privora-api  Started",
          "[+] Container privora-db   Healthy",
          "[+] Preview ready at http://localhost:8000",
        ],
      },
    ],
  },
  schedulith: {
    title: "schedulith — C++ test & demo run",
    tabs: [
      {
        id: "ctest",
        label: "ctest",
        command: "ctest --test-dir build --output-on-failure",
        lines: [
          "Test project build",
          "1/4 Test #1: parser_tests      ... Passed",
          "2/4 Test #2: scheduler_tests   ... Passed",
          "3/4 Test #3: conflict_tests    ... Passed",
          "4/4 Test #4: export_tests      ... Passed",
          "100% tests passed, 0 tests failed out of 4 (sample)",
        ],
      },
      {
        id: "run",
        label: "run",
        command: "./build/schedulith --demo",
        lines: [
          "schedulith v0.1 · sample schedule",
          "08:00  Deep Work Block    [accepted]",
          "10:30  Code Review        [accepted]",
          "14:00  Focus Session      [pending]",
          "15:30  Buffer             [accepted]",
        ],
      },
    ],
  },
};

export function CliReplay({ slug }: { slug: string }) {
  const key = slug.trim().toLowerCase();
  const config = CLI_REPLAY_CONFIG[key];
  const [activeTabId, setActiveTabId] = useState(
    config?.tabs[0]?.id ?? ""
  );

  if (!config) return null;

  const activeTab =
    config.tabs.find((tab) => tab.id === activeTabId) ?? config.tabs[0];
  const panelId = `cli-replay-panel-${key}`;

  return (
    <section aria-labelledby="cli-replay-heading" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-accent" aria-hidden="true" />
          <h2
            id="cli-replay-heading"
            className="text-lg font-bold text-foreground"
          >
            CLI Replay
          </h2>
        </div>
        <span className="inline-flex items-center rounded-full border border-accent/30 bg-accent-soft px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-accent">
          Interactive preview (sample output)
        </span>
      </div>

      <div className="terminal-window overflow-hidden">
        <div className="flex items-center gap-1.5 border-b border-border bg-surface-muted px-3 py-2">
          <span className="flex shrink-0 gap-1.5" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-accent/70" />
            <span className="h-2 w-2 rounded-full bg-accent/40" />
            <span className="h-2 w-2 rounded-full bg-border-strong" />
          </span>
          <span className="ml-1 truncate font-mono text-[10px] text-foreground-muted sm:text-[11px]">
            {config.title}
          </span>
        </div>

        <div
          role="tablist"
          aria-label="CLI replay tabs"
          className="flex flex-wrap gap-1.5 border-b border-border bg-surface px-3 py-2"
        >
          {config.tabs.map((tab) => {
            const isActive = tab.id === activeTab.id;
            return (
              <button
                key={tab.id}
                id={`cli-replay-tab-${key}-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={panelId}
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActiveTabId(tab.id)}
                className={cn(
                  "inline-flex min-h-8 items-center rounded-md border px-2.5 py-1 font-mono text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
                  isActive
                    ? "border-accent/50 bg-accent-soft text-foreground"
                    : "border-border bg-surface text-foreground-secondary hover:border-border-strong hover:text-foreground"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div
          id={panelId}
          role="tabpanel"
          aria-labelledby={`cli-replay-tab-${key}-${activeTab.id}`}
          className="bg-surface-elevated px-3 py-3 font-mono text-[11px] leading-relaxed sm:px-4 sm:py-4 sm:text-xs"
        >
          <div
            key={activeTab.id}
            className="motion-safe:animate-[cli-replay-enter_160ms_ease-out]"
          >
            <div className="flex min-w-0 items-start gap-2">
              <span className="shrink-0 text-accent">$</span>
              <span className="min-w-0 break-all text-foreground">
                {activeTab.command}
              </span>
            </div>
            <div className="mt-2 space-y-0.5 border-l-2 border-accent/30 pl-3 text-foreground-secondary">
              {activeTab.lines.map((line, index) => (
                <p
                  key={`${activeTab.id}-line-${index}`}
                  className="whitespace-pre-wrap break-words"
                >
                  {line}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
