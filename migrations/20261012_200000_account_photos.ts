import { sql, type MigrateUpArgs } from "@payloadcms/db-postgres";
import { sharedWorkspaceSchema } from "../features/access/workspaceEnvironment.ts";
import { accountPhotoSchemaSQL } from "../features/account/photoSchema.ts";
export async function up({ db }: MigrateUpArgs) {
  const schema = sharedWorkspaceSchema();
  if (process.env.VERCEL_ENV === "preview" && schema === "public")
    throw new Error("Account photo previews require isolated account data.");
  await db.execute(sql.raw(accountPhotoSchemaSQL(schema)));
}
export async function down() {
  throw new Error("Roll back the application while preserving account photos.");
}
