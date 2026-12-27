export const revalidate = 3600;

import Link from "next/link";
import { Container } from "@/components/layout/container";

export default function AboutPage() {
  return (
    <main className="w-full py-10">
      <Container>
        <h1 className="text-3xl font-bold mb-6">About</h1>
        <p className="mb-6">
          Software engineering portfolio site built with Next.js, Tailwind CSS,
          and Prisma on Supabase.
        </p>
        <p className="mb-6">
          Explore experience, education, certifications, and projects using the
          navigation above.
        </p>
        <Link
          href="/projects"
          className="text-sm font-medium hover:underline transition-colors"
        >
          View Projects →
        </Link>
      </Container>
    </main>
  );
}
