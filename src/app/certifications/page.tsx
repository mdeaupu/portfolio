import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Image from "next/image";

export default async function CertificationsPage() {
  // Mengambil semua data sertifikasi dari database
  const certifications = await prisma.certification.findMany({
    orderBy: {
      issueDate: "desc",
    },
  });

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
                <div className="h-16 w-16 bg-slate-100 rounded shrink-0 flex items-center justify-center overflow-hidden border">
                  {cert.image ? (
                    <Image
                      src={cert.image}
                      alt={cert.issuingOrg}
                      width={64}
                      height={64}
                      className="object-contain"
                    />
                  ) : (
                    <div className="text-[10px] text-slate-400">Logo</div>
                  )}
                </div>

                {/* Content */}
                <div className="grow space-y-1">
                  <h3 className="text-lg font-bold leading-tight">
                    {cert.name}
                  </h3>
                  <p className="text-sm font-medium text-slate-700">
                    {cert.issuingOrg}
                  </p>
                  <div className="text-xs text-muted-foreground space-y-0.5">
                    <p>
                      Diterbitkan{" "}
                      {cert.issueDate.toLocaleDateString("id-ID", {
                        month: "long",
                        year: "numeric",
                      })}
                      {cert.expiryDate &&
                        ` • Kedaluwarsa ${cert.expiryDate.toLocaleDateString("id-ID", { month: "long", year: "numeric" })}`}
                    </p>
                    {cert.credentialId && (
                      <p>ID Kredensial {cert.credentialId}</p>
                    )}
                  </div>

                  {/* Button Action */}
                  <div className="pt-4">
                    {cert.credentialUrl && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-full px-6 font-semibold border-slate-300"
                        asChild
                      >
                        <a
                          href={cert.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Tampilkan kredensial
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
