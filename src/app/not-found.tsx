import Link from "next/link";
import { Container } from "@/components/layout/container";

export default function NotFound() {
  return (
    <main className="w-full py-20 flex items-center justify-center">
      <Container className="text-center">
        <h1 className="text-3xl font-bold mb-4">Page not found</h1>
        <p className="mb-6 text-muted-foreground">
          The page you are looking for does not exist.
        </p>
        <Link
          href="/"
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Back to home
        </Link>
      </Container>
    </main>
  );
}
