import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Image from "next/image";
import { Container } from "@/components/layout/container";

export const revalidate = 3600;

export default async function CertificationsPage() {
  const certifications = await prisma.certification.findMany({
    orderBy: {
      issueDate: "desc",
    },
  });

  if (certifications.length === 0) {
    return (
      <main className="w-full py-10">
        <Container>
          <h1 className="text-3xl font-bold mb-6">Certifications</h1>
          <p className="text-muted-foreground mb-6">
            No certification data available yet.
          </p>
          <Link
            href="/"
            className="text-sm font-medium hover:underline transition-colors"
          >
            Back to home
          </Link>
        </Container>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-6 py-10">
      {/* Header & Back Button */}
      <div className="flex items-center gap-2 mb-6">
        <Link
          href="/"
          className="p-2 hover:bg-slate-100 rounded-full transition-colors"
        >
          <ArrowLeft className="h-6 w-6" />
        </Link>
        <span className="text-xl font-medium">mdeaupu</span>
      </div>

      <h1 className="text-4xl font-bold mb-10">All Certifications</h1>

      <div className="space-y-6">
        {certifications.length > 0 ? (
          certifications.map((cert) => (
            <Card
              key={cert.id}
              className="overflow-hidden border border-slate-200 shadow-none p-6"
            >
              <div className="flex flex-col md:flex-row gap-6">
                {/* Placeholder Logo / Image */}
                <div className="h-16 w-16 md:h-48 md:w-48 bg-slate-100 rounded shrink-0 flex items-center justify-center overflow-hidden border">
                  {cert.image ? (
                    <Image
                      src={cert.image}
                      alt={cert.issuingOrg}
                      /* Gunakan class CSS untuk handle ukuran image agar mengikuti container parent */
                      width={200}
                      height={200}
                      className="object-contain w-full h-full"
                    />
                  ) : (
                    <div className="text-[10px] md:text-sm text-slate-400">
                      Logo
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="grow space-y-1">
                  {/* Mobile: text-lg, Desktop: text-2xl atau text-xl */}
                  <h3 className="text-lg md:text-2xl font-bold leading-tight">
                    {cert.name}
                  </h3>

                  {/* Mobile: text-sm, Desktop: text-base */}
                  <p className="text-sm md:text-base font-medium text-slate-700">
                    {cert.issuingOrg}
                  </p>

                  {/* Mobile: text-xs, Desktop: text-sm */}
                  <div className="text-xs md:text-sm text-muted-foreground space-y-0.5">
                    <p>
                      Issued{" "}
                      {cert.issueDate.toLocaleDateString("en-US", {
                        month: "long",
                        year: "numeric",
                      })}
                      {cert.expiryDate &&
                        ` • Expires ${cert.expiryDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}`}
                    </p>
                    {cert.credentialId && (
                      <p>Credential ID {cert.credentialId}</p>
                    )}
                  </div>

                  {/* Button Action */}
                  <div className="pt-4">
                    {cert.credentialUrl && (
                      <Button
                        variant="outline"
                        /* Mobile: size sm, Desktop: default (lebih besar) */
                        size="sm"
                        className="rounded-full px-6 md:px-8 md:py-6 md:text-base font-semibold border-slate-300"
                        asChild
                      >
                        <a
                          href={cert.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Show credential
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))
        ) : (
          <div className="text-center py-20 border rounded-xl border-dashed">
            <p className="text-muted-foreground">Belum ada data sertifikasi.</p>
          </div>
        )}
      </div>
    </main>
  );
}
