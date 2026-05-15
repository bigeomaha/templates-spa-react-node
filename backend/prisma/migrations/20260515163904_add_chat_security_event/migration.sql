-- CreateTable
CREATE TABLE "chatsecurityevents" (
    "chatsecurityevent_id" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,
    "deleted_at" TIMESTAMPTZ,
    "event_type" TEXT NOT NULL,
    "ip_hash" TEXT NOT NULL,
    "session_fingerprint" TEXT,
    "provider_requested" TEXT,
    "provider_used" TEXT,
    "model_requested" TEXT,
    "model_used" TEXT,
    "request_id" TEXT NOT NULL,
    "status_code" INTEGER NOT NULL,
    "metadata_json" JSONB,

    CONSTRAINT "chatsecurityevents_pkey" PRIMARY KEY ("chatsecurityevent_id")
);

-- CreateIndex
CREATE INDEX "idx_chatsecurityevents_deleted_at" ON "chatsecurityevents"("deleted_at");

-- CreateIndex
CREATE INDEX "idx_chatsecurityevents_created_at" ON "chatsecurityevents"("created_at");

-- CreateIndex
CREATE INDEX "idx_chatsecurityevents_iphash_createdat" ON "chatsecurityevents"("ip_hash", "created_at");

-- CreateIndex
CREATE INDEX "idx_chatsecurityevents_eventtype_createdat" ON "chatsecurityevents"("event_type", "created_at");

-- CreateIndex
CREATE INDEX "idx_chatsecurityevents_requestid" ON "chatsecurityevents"("request_id");
