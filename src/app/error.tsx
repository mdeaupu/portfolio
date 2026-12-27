"use client";

import Link from "next/link";
import { Container } from "@/components/layout/container";

export default function Error() {
  return (
    <main className="w-full py-20 flex items-center justify-center">
      <Container className="text-center">
        <h1 className="text-3xl font-bold mb-4">Something went wrong</h1>
        <p className="mb-6 text-muted-foreground">
          We encountered an unexpected error. Please try again.
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            onClick={() => window.location.reload()}
          >
            Try again
          </button>
          <Link
            href="/"
            className="text-sm font-medium hover:underline transition-colors"
          >
            Back to home
          </Link>
        </div>
      </Container>
    </main>
  );
}
