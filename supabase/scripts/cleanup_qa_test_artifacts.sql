-- ==============================================================================
-- CNG DEAL DESK ALPHA V2 — REVERSIBLE TEST DATA CLEANUP (STRICTLY UNEXECUTED)
-- Target: Supabase SQL Editor
-- Scope: Purges QA test artifacts (DIVINE MILLERS LIRA & 13.555555% observation)
-- Safe Execution: Enclosed in a dry-runnable transaction block with rollback
-- ==============================================================================

BEGIN;

-- 1. Read-only audit verification of targeted test records before deletion
SELECT 'TARGET_PARTY' AS audit_type, id, legal_name, counterparty_code, role, district
FROM public.parties
WHERE legal_name ILIKE '%DIVINE MILLERS LIRA%' OR counterparty_code ILIKE '%DIVINE%';

SELECT 'TARGET_OBSERVATION' AS audit_type, id, observation_code, commodity, moisture_percentage, quality_grade, notes
FROM public.observations
WHERE moisture_percentage > 13.55 AND moisture_percentage < 13.56;

-- 2. Deletion of test observation artifact
DELETE FROM public.observations
WHERE moisture_percentage > 13.55 AND moisture_percentage < 13.56;

-- 3. Deletion of test counterparty artifact
DELETE FROM public.parties
WHERE legal_name ILIKE '%DIVINE MILLERS LIRA%';

-- 4. Audit verification after deletion
SELECT 'POST_CLEANUP_PARTY_CHECK' AS audit_type, COUNT(*) AS remaining_count
FROM public.parties
WHERE legal_name ILIKE '%DIVINE MILLERS LIRA%';

SELECT 'POST_CLEANUP_OBS_CHECK' AS audit_type, COUNT(*) AS remaining_count
FROM public.observations
WHERE moisture_percentage > 13.55 AND moisture_percentage < 13.56;

-- SAFETY DEFAULT: ROLLBACK;
-- To execute permanently when authorized by Collins/Clarence, change ROLLBACK to COMMIT;
ROLLBACK;
