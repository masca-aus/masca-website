import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres';

export async function up({ db }: MigrateUpArgs) {
  await db.execute(sql`ALTER TABLE "sponsors" ALTER COLUMN "date" DROP NOT NULL;`);
}

export async function down({ db }: MigrateDownArgs) {
  // PostgreSQL requires every sponsor to have a real date before reverting.
  await db.execute(sql`ALTER TABLE "sponsors" ALTER COLUMN "date" SET NOT NULL;`);
}
