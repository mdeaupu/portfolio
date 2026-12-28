import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import {
  CommandShell,
  type ShellProject,
} from "@/components/features/command-shell";
import { prisma } from "@/lib/prisma";

const getShellProjects = unstable_cache(
  async (): Promise<ShellProject[]> => {
    try {
      return await prisma.project.findMany({
        where: { isPublished: true },
        orderBy: [
          { isFeatured: "desc" },
          { sortOrder: "asc" },
          { createdAt: "desc" },
        ],
        select: {
          slug: true,
          title: true,
          githubPrimaryLanguage: true,
          category: true,
        },
      });
    } catch {
      return [];
    }
  },
  ["command-shell-published-projects"],
  { revalidate: 3600 }
);

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://mdeaupu.vercel.app"
  ),
  title: {
    default: "M. Dezan Audiza Putra (Dezan.dev) — Software & AI Engineer",
    template: "%s | Dezan.dev",
  },
  description:
    "Software engineering portfolio of M. Dezan Audiza Putra (mdeaupu) — projects, experience, education, and certifications.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    siteName: "Dezan.dev",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const shellProjects = await getShellProjects();

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-screen flex flex-col items-center font-sans">
        <ThemeProvider>
          <a 
            href="#main-content" 
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
          >
            Skip to content
          </a>
          <div className="flex min-h-screen flex-col w-full">
            <Navbar />
            <main id="main-content" className="flex-1 w-full">{children}</main>
            <Footer />
          </div>
          <CommandShell projects={shellProjects} />
        </ThemeProvider>
      </body>
    </html>
  );
}
