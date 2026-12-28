"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Code2, Menu, X, ArrowUpRight, Terminal } from "lucide-react";
import { useState } from "react";
import { ThemeToggle } from "./theme-toggle";
import { COMMAND_SHELL_OPEN_EVENT } from "@/components/features/command-shell";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/experience", label: "Experience" },
  { href: "/education", label: "Education" },
  { href: "/certifications", label: "Certifications" },
  { href: "/projects", label: "Projects" },
];

export function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const openCommandShell = (trigger?: HTMLElement) => {
    setIsOpen(false);
    window.dispatchEvent(
      new CustomEvent(COMMAND_SHELL_OPEN_EVENT, {
        detail: { trigger: trigger ?? null },
      })
    );
  };

  return (
    <nav className="sticky top-0 z-40 h-16 md:h-[70px] border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="flex items-center justify-between h-full px-5 sm:px-6 md:px-7 lg:px-8 xl:px-10">
        <Link
          href="/"
          className="flex items-center gap-2 text-foreground group"
          aria-label="Home"
        >
          <Code2 className="h-5 w-5 text-accent transition-colors group-hover:text-accent/80" />
          <span className="font-mono text-sm font-bold tracking-tight">
            Dezan.dev
          </span>
        </Link>

        <div className="hidden lg:flex items-center gap-6">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-medium transition-colors relative",
                isActive(link.href)
                  ? "text-foreground after:absolute after:bottom-[-8px] after:left-0 after:right-0 after:h-0.5 after:bg-accent"
                  : "text-foreground-secondary hover:text-foreground"
              )}
              aria-current={isActive(link.href) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={(event) => openCommandShell(event.currentTarget)}
            title="Command palette (Ctrl+K)"
            aria-label="Open command shell"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-surface px-2.5 text-foreground-secondary transition-colors hover:border-accent/40 hover:bg-accent-soft hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
          >
            <Terminal className="h-4 w-4" aria-hidden="true" />
            <kbd className="hidden xl:inline-flex items-center rounded border border-border bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] leading-none text-foreground-muted">
              Ctrl K
            </kbd>
          </button>
          <ThemeToggle />
          <Link
            href="/contact"
            className="inline-flex items-center gap-1 text-sm font-medium transition-all bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 button-press shadow-sm"
          >
            Contact <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="lg:hidden flex items-center gap-1">
          <button
            type="button"
            onClick={(event) => openCommandShell(event.currentTarget)}
            title="Command palette (Ctrl+K)"
            aria-label="Open command shell"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-foreground-secondary transition-colors hover:bg-accent-soft hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
          >
            <Terminal className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-lg p-2 text-foreground hover:bg-accent-soft transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            aria-label="Toggle menu"
            onClick={() => setIsOpen((prev) => !prev)}
          >
            {isOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {isOpen && (
        <div
          id="mobile-menu"
          className="lg:hidden border-t border-border bg-surface px-5 pb-4 pt-2 space-y-2"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "block rounded-lg px-3 py-2 text-base font-medium transition-colors",
                isActive(link.href)
                  ? "bg-accent-soft text-foreground border-l-2 border-accent"
                  : "text-foreground-secondary hover:text-foreground hover:bg-muted"
              )}
              onClick={() => setIsOpen(false)}
              aria-current={isActive(link.href) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2 flex items-center justify-between">
            <ThemeToggle />
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center gap-1 w-full justify-center rounded-lg px-3 py-2 text-base font-medium transition-all bg-primary text-primary-foreground hover:bg-primary/90 button-press shadow-sm"
            onClick={() => setIsOpen(false)}
          >
            Contact <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </nav>
  );
}
