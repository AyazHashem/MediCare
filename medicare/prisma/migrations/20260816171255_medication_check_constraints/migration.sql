-- CHECK constraints for Medication: date ordering + non-empty dosage/frequency.
-- Zod validates these at the API boundary already; this is a defense-in-depth
-- DB-level guarantee against any insert path that bypasses the API layer.

ALTER TABLE "Medication"
  ADD CONSTRAINT "Medication_endDate_after_startDate"
  CHECK ("endDate" IS NULL OR "endDate" >= "startDate");

ALTER TABLE "Medication"
  ADD CONSTRAINT "Medication_dosage_not_blank"
  CHECK (length(trim("dosage")) > 0);

ALTER TABLE "Medication"
  ADD CONSTRAINT "Medication_frequency_not_blank"
  CHECK (length(trim("frequency")) > 0);
