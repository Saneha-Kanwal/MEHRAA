-- CreateTable
CREATE TABLE "SizeChart" (
    "id" TEXT NOT NULL,
    "product_type" VARCHAR(50) NOT NULL,
    "brand" VARCHAR(100),
    "size_label" VARCHAR(10) NOT NULL,
    "measurement_ranges" JSONB NOT NULL,
    "confidence_rules" JSONB,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SizeChart_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AgentSession" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "slots_collected" JSONB NOT NULL,
    "conversation_context" JSONB,
    "last_intent" VARCHAR(50),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AgentSession_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SizeChart_product_type_brand_size_label_key" ON "SizeChart"("product_type", "brand", "size_label");

-- CreateIndex
CREATE INDEX "SizeChart_product_type_brand_idx" ON "SizeChart"("product_type", "brand");

-- CreateIndex
CREATE INDEX "SizeChart_is_default_product_type_idx" ON "SizeChart"("is_default", "product_type");

-- CreateIndex
CREATE INDEX "SizeChart_product_type_idx" ON "SizeChart"("product_type");

-- CreateIndex
CREATE INDEX "AgentSession_userId_idx" ON "AgentSession"("userId");

-- CreateIndex
CREATE INDEX "AgentSession_expiresAt_idx" ON "AgentSession"("expiresAt");

-- CreateIndex
CREATE INDEX "AgentSession_userId_expiresAt_idx" ON "AgentSession"("userId", "expiresAt");

-- AddForeignKey
ALTER TABLE "AgentSession" ADD CONSTRAINT "AgentSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

