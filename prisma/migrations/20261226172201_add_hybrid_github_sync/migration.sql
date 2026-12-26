-- CreateEnum
CREATE TYPE "ExperienceType" AS ENUM ('EMPLOYMENT', 'INTERNSHIP', 'FREELANCE', 'ORGANIZATION', 'VOLUNTEER', 'COMMITTEE', 'PROJECT_BASED');

-- CreateEnum
CREATE TYPE "ProjectStatus" AS ENUM ('IN_PROGRESS', 'COMPLETED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "ProjectCategory" AS ENUM ('WEB_DEVELOPMENT', 'BACKEND', 'FULL_STACK', 'AI_ML', 'ACADEMIC', 'OPEN_SOURCE', 'OTHER');

-- CreateEnum
CREATE TYPE "SyncStatus" AS ENUM ('SUCCESS', 'PARTIAL', 'FAILED');

-- AlterTable: gunakan IF NOT EXISTS untuk description & url agar aman jika sudah ada di DB
ALTER TABLE "Certification"
ADD COLUMN IF NOT EXISTS "category" TEXT,
ADD COLUMN IF NOT EXISTS "credentialType" TEXT,
ADD COLUMN IF NOT EXISTS "description" TEXT,
ADD COLUMN IF NOT EXISTS "skills" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN IF NOT EXISTS "sortOrder" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN IF NOT EXISTS "url" TEXT;

-- AlterTable
ALTER TABLE "Education"
ADD COLUMN "achievements" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "coursework" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "gpa" TEXT,
ADD COLUMN "isCurrent" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "location" TEXT,
ADD COLUMN "sortOrder" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "Experience"
ADD COLUMN "achievements" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "organizationUrl" TEXT,
ADD COLUMN "responsibilities" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "sortOrder" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "technologies" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "type" "ExperienceType" NOT NULL DEFAULT 'PROJECT_BASED',
ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "Profile"
ADD COLUMN "availabilityStatus" TEXT,
ADD COLUMN "headline" TEXT,
ADD COLUMN "location" TEXT,
ADD COLUMN "showEmail" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable: slug dibuat nullable dulu untuk backfill data eksisting
ALTER TABLE "Project"
ADD COLUMN "category" "ProjectCategory" NOT NULL DEFAULT 'OTHER',
ADD COLUMN "contributions" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "documentationUrl" TEXT,
ADD COLUMN "endDate" TIMESTAMP(3),
ADD COLUMN "features" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "galleryUrls" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "githubDescription" TEXT,
ADD COLUMN "githubForks" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "githubFullName" TEXT,
ADD COLUMN "githubPrimaryLanguage" TEXT,
ADD COLUMN "githubPushedAt" TIMESTAMP(3),
ADD COLUMN "githubRepoId" TEXT,
ADD COLUMN "githubStars" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "githubSyncedAt" TIMESTAMP(3),
ADD COLUMN "githubTopics" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "isPublished" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "learnings" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "problem" TEXT,
ADD COLUMN "role" TEXT,
ADD COLUMN "slug" TEXT,
ADD COLUMN "solution" TEXT,
ADD COLUMN "sortOrder" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "startDate" TIMESTAMP(3),
ADD COLUMN "status" "ProjectStatus" NOT NULL DEFAULT 'IN_PROGRESS',
ADD COLUMN "subtitle" TEXT,
ADD COLUMN "syncFromGithub" BOOLEAN NOT NULL DEFAULT false,
ALTER COLUMN "techStack" SET DEFAULT ARRAY[]::TEXT[];

-- Backfill slug unik dari title (fallback ke id penuh jika duplikat/kosong)
WITH generated AS (
  SELECT
    "id",
    COALESCE(
      NULLIF(trim(BOTH '-' FROM lower(regexp_replace("title", '[^a-zA-Z0-9]+', '-', 'g'))), ''),
      'project'
    ) AS base_slug,
    ROW_NUMBER() OVER (
      PARTITION BY COALESCE(
        NULLIF(trim(BOTH '-' FROM lower(regexp_replace("title", '[^a-zA-Z0-9]+', '-', 'g'))), ''),
        'project'
      )
      ORDER BY "createdAt", "id"
    ) AS rn
  FROM "Project"
)
UPDATE "Project" p
SET "slug" = CASE
  WHEN g.rn = 1 THEN g.base_slug
  ELSE g.base_slug || '-' || p."id"
END
FROM generated g
WHERE p."id" = g."id" AND p."slug" IS NULL;

-- Kunci slug menjadi NOT NULL setelah semua baris terisi
ALTER TABLE "Project" ALTER COLUMN "slug" SET NOT NULL;

-- AlterTable
ALTER TABLE "SocialLink"
ADD COLUMN "isVisible" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "label" TEXT,
ADD COLUMN "sortOrder" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "SyncLog" (
    "id" TEXT NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'github',
    "status" "SyncStatus" NOT NULL,
    "reposFetched" INTEGER NOT NULL DEFAULT 0,
    "reposCreated" INTEGER NOT NULL DEFAULT 0,
    "reposUpdated" INTEGER NOT NULL DEFAULT 0,
    "reposSkipped" INTEGER NOT NULL DEFAULT 0,
    "errorMessage" TEXT,
    "ranAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SyncLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SyncLog_source_ranAt_idx" ON "SyncLog"("source", "ranAt");

-- CreateIndex
CREATE INDEX "Certification_sortOrder_issueDate_idx" ON "Certification"("sortOrder", "issueDate");

-- CreateIndex
CREATE INDEX "Education_sortOrder_startDate_idx" ON "Education"("sortOrder", "startDate");

-- CreateIndex
CREATE INDEX "Experience_sortOrder_startDate_idx" ON "Experience"("sortOrder", "startDate");

-- CreateIndex
CREATE UNIQUE INDEX "Project_slug_key" ON "Project"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Project_githubRepoId_key" ON "Project"("githubRepoId");

-- CreateIndex
CREATE INDEX "Project_isPublished_isFeatured_sortOrder_idx" ON "Project"("isPublished", "isFeatured", "sortOrder");

-- CreateIndex
CREATE INDEX "Project_status_idx" ON "Project"("status");

-- CreateIndex
CREATE INDEX "Project_category_idx" ON "Project"("category");

-- CreateIndex
CREATE INDEX "SocialLink_profileId_sortOrder_idx" ON "SocialLink"("profileId", "sortOrder");