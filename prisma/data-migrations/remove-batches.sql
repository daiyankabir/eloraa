DO $$
BEGIN
  IF to_regclass('"Order"') IS NULL THEN
    RETURN;
  END IF;

  ALTER TABLE "Order"
    ADD COLUMN IF NOT EXISTS "legacyFulfillmentName" TEXT,
    ADD COLUMN IF NOT EXISTS "legacyFulfillmentStartAt" TIMESTAMP(3),
    ADD COLUMN IF NOT EXISTS "legacyFulfillmentEndAt" TIMESTAMP(3),
    ADD COLUMN IF NOT EXISTS "legacyDeliveryEstimate" TEXT;

  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND table_name = 'Order'
      AND column_name = 'batchId'
  ) THEN
    IF to_regclass('"PreorderBatch"') IS NULL THEN
      RAISE EXCEPTION 'Cannot preserve order history: PreorderBatch table is missing';
    END IF;

    IF EXISTS (
      SELECT 1
      FROM "Order" AS existing_order
      LEFT JOIN "PreorderBatch" AS existing_batch
        ON existing_batch.id = existing_order."batchId"
      WHERE existing_order."batchId" IS NOT NULL
        AND existing_batch.id IS NULL
    ) THEN
      RAISE EXCEPTION 'Cannot preserve order history: an order references a missing batch';
    END IF;

    UPDATE "Order" AS existing_order
    SET
      "legacyFulfillmentName" = COALESCE(existing_order."legacyFulfillmentName", existing_batch.name),
      "legacyFulfillmentStartAt" = COALESCE(existing_order."legacyFulfillmentStartAt", existing_batch."openDate"),
      "legacyFulfillmentEndAt" = COALESCE(existing_order."legacyFulfillmentEndAt", existing_batch."closeDate"),
      "legacyDeliveryEstimate" = COALESCE(existing_order."legacyDeliveryEstimate", existing_batch."estimatedDeliveryText")
    FROM "PreorderBatch" AS existing_batch
    WHERE existing_order."batchId" = existing_batch.id;

    ALTER TABLE "Order" ALTER COLUMN "batchId" DROP NOT NULL;
  END IF;

  ALTER TABLE "Order" DROP COLUMN IF EXISTS "batchId";
END $$;

DROP TABLE IF EXISTS "BatchProduct";
DROP TABLE IF EXISTS "PreorderBatch";
