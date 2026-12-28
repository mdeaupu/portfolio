import Link from "next/link";
import { Code2 } from "lucide-react";
import { Container } from "./container";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface mt-auto">
      <Container>
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 pt-8 pb-12">
          <div className="flex flex-col items-center md:items-start gap-3">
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
            <div className="font-mono text-xs text-foreground-muted flex items-center gap-1">
              <span className="text-accent">mdeaupu@dezan</span>
              <span>~</span>
              <span className="cursor-blink"></span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6 text-sm text-foreground-secondary">
            <Link href="/" className="hover:text-foreground transition-colors">
              Home
            </Link>
            <Link
              href="/about"
              className="hover:text-foreground transition-colors"
            >
              About
            </Link>
            <Link
              href="/projects"
              className="hover:text-foreground transition-colors"
            >
              Projects
            </Link>
            <Link
              href="/resume"
              className="hover:text-foreground transition-colors"
            >
              Resume
            </Link>
            <Link
              href="/contact"
              className="hover:text-foreground transition-colors"
            >
              Contact
            </Link>
          </div>

          <div className="flex flex-col items-center md:items-end gap-2">
            <a
              href="https://github.com/mdeaupu"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground-secondary hover:text-accent transition-colors text-sm font-medium"
              aria-label="GitHub"
            >
              GitHub
            </a>
            <p className="text-xs text-foreground-muted">
              © {new Date().getFullYear()} Dezan.dev
            </p>
          </div>
        </div>
      </Container>
    </footer>
  );
}
