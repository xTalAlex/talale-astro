-- CreateTable
CREATE TABLE "screen_recording" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "path" TEXT NOT NULL,
    "title" VARCHAR(200),
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "durationMs" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "ipHash" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "screen_recording_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "screen_recording_path_key" ON "screen_recording"("path");

-- CreateIndex
CREATE INDEX "screen_recording_ipHash_createdAt_idx" ON "screen_recording"("ipHash", "createdAt");

-- CreateIndex
CREATE INDEX "screen_recording_userId_createdAt_idx" ON "screen_recording"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "screen_recording_status_createdAt_idx" ON "screen_recording"("status", "createdAt");

-- AddForeignKey
ALTER TABLE "screen_recording" ADD CONSTRAINT "screen_recording_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddCheckConstraints
ALTER TABLE "screen_recording"
  ADD CONSTRAINT "screen_recording_duration_check" CHECK ("durationMs" > 0 AND "durationMs" <= 600000),
  ADD CONSTRAINT "screen_recording_size_check" CHECK ("sizeBytes" > 0 AND "sizeBytes" <= 49283072),
  ADD CONSTRAINT "screen_recording_status_check" CHECK ("status" IN ('pending', 'ready', 'rejected'));
