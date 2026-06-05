-- Short-lived storage so user uploads can be exposed as HTTPS URLs for LightX.

CREATE TABLE "TryOnTempImage" (
    "id" TEXT NOT NULL,
    "imageBytes" BYTEA NOT NULL,
    "contentType" VARCHAR(128) NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TryOnTempImage_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "TryOnTempImage_expiresAt_idx" ON "TryOnTempImage"("expiresAt");
