---
name: Customer Revenue Feature
description: bill_to_party (BillToPartyLegalEntityFullName) column added for customer revenue analysis; how the fast-path and SQL builder work.
---

## Rule
The `bill_to_party` column (DB name) maps from Excel column `BillToPartyLegalEntityFullName`. All customer revenue queries must apply the same P&L exclusions as GB P&L Revenue: `order_reason NOT IN ('YEH','YEI','YEJ','YEK','YN2')` and `NOT starts_with(gl_account, '139')`.

**Why:** The Bosch Excel data contains 78 columns; columns 77-78 were not previously in the DB schema. Customer billing entities (e.g. Robert Bosch GmbH, Royal Enfield, Mercedes-Benz India) live in `bill_to_party`. Without the P&L exclusions, revenue figures include intercompany eliminations.

**How to apply:**
- New migrations go in `ledgerlm/server/migrations/`, imported and called in `server/index.ts` startup block.
- `_build_customer_revenue_sql()` in `semantic_sql_service.py` handles top-N, specific customer ILIKE, entity filter, and multi-year YoY automatically.
- The CUSTOMER FAST-PATH (added just before REVENUE FAST-PATH around line 13704) intercepts `\bcustomer\b` + `\brevenue\b` so the generic revenue path doesn't swallow customer queries.
- `_q_lower` must be defined once at the top of the `if original_query and not is_nemko...` block — not inside each fast-path branch.
- Business terms seeded from `BOSCH_BUSINESS_TERMS` in `server/seed/bosch-business-logic.ts`; query patterns from `BOSCH_QUERY_PATTERNS`.
