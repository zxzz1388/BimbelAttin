---
name: Bimbel DB tables
description: Overview of custom DB tables added for Bimbel Attin beyond the original schema
---

New tables added to lib/db (all pushed to production DB):
- `payments` — payment records per registration (invoiceNo unique, totalPaid accumulates, status auto-derived: Cicilan/Lunas/Menunggak)
- `programs` — editable program content (reguler/intensif), lazy-seeded on first GET /api/programs
- `site_config` — key-value store for admin-configurable settings (e.g. floating_promo_amount)

TryoutQuestion JSONB type extended with `expImg?: string | null` field. JSONB fields can be extended without DB migration.

**Why:** JSONB is schema-less on the DB side; TypeScript type addition + app code is sufficient.

**How to apply:** For any new optional fields in JSONB columns (tryouts.questions, programs.features), just update the TypeScript type in lib/db/src/schema/*.ts — no `pnpm db push` needed.
