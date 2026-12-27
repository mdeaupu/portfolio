import Link from "next/link";
import { Code2 } from "lucide-react";
import { Container } from "./container";

export function Footer() {
  return (
    <footer className="border-t border-border bg-background mt-auto">
      <Container>
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 pt-8 pb-12">
          <Link
            href="/"
            className="flex items-center gap-2 text-foreground"
            aria-label="Home"
          >
            <Code2 className="h-5 w-5" />
            <span className="font-mono text-sm font-bold tracking-tight">
              {`</>`} Dezan.dev
            </span>
          </Link>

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
              href="/contact"
              className="hover:text-foreground transition-colors"
            >
              Contact
            </Link>
          </div>

          <a
            href="https://github.com/mdeaupu"
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground-secondary hover:text-foreground transition-colors"
            aria-label="GitHub"
          >
            GitHub
          </a>

          <p className="text-xs text-foreground-muted">
            © {new Date().getFullYear()} Dezan.dev
          </p>
        </div>
      </Container>
    </footer>
  );
}
