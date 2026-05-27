import { db } from "../db";
import { sql } from "drizzle-orm";

/**
 * Adds bill_to_party (BillToPartyLegalEntityFullName) and project_type
 * columns to cube_fact_data for customer revenue analysis.
 * Idempotent — safe to run on every startup.
 */
export async function addCustomerColumns(): Promise<void> {
  try {
    // Add bill_to_party column
    await db.execute(sql`
      ALTER TABLE cube_fact_data
      ADD COLUMN IF NOT EXISTS bill_to_party VARCHAR(500)
    `);

    // Add project_type column
    await db.execute(sql`
      ALTER TABLE cube_fact_data
      ADD COLUMN IF NOT EXISTS project_type VARCHAR(255)
    `);

    // Index on bill_to_party for fast GROUP BY / WHERE queries
    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS idx_cube_fact_data_bill_to_party
      ON cube_fact_data(bill_to_party)
    `);

    console.log('✅ Customer columns (bill_to_party, project_type) added to cube_fact_data');
  } catch (err: any) {
    console.warn('⚠️  add-customer-columns migration skipped —', err.message);
  }
}
