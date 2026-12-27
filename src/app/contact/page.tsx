export const revalidate = 3600;

import Link from "next/link";
import { Container } from "@/components/layout/container";

export default function ContactPage() {
  return (
    <main className="w-full py-10">
      <Container>
        <h1 className="text-3xl font-bold mb-6">Contact</h1>
        <p className="mb-6">
          The contact form will be enabled in the next phase. In the meantime,
          you can reach out via GitHub.
        </p>
        <a
          href="https://github.com/mdeaupu"
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium hover:underline transition-colors"
        >
          Message on GitHub →
        </a>
        <Link
          href="/"
          className="mt-4 inline-block text-sm font-medium hover:underline transition-colors"
        >
          Back to home
        </Link>
      </Container>
    </main>
  );
}
