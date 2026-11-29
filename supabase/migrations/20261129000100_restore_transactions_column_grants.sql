-- Restore authenticated transaction INSERT and UPDATE permissions.
-- Keep system-managed columns protected.

GRANT INSERT (
    id, type, amount, txn_date, source_id,
    to_source_id, tag_id, description, is_special
),
UPDATE (
    amount, txn_date, source_id,
    to_source_id, tag_id, description, is_special
)
ON public.transactions TO authenticated;
