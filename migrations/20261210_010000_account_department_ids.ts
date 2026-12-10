import { sql, type MigrateUpArgs } from '@payloadcms/db-postgres';
import { workspaceSchema } from '../features/access/workspaceEnvironment.ts';
import { departmentSchemaSQL } from '../features/dashboard/departmentSchema.ts';

export async function up({ db }: MigrateUpArgs): Promise<void> {
  const schema = workspaceSchema();
  if (process.env.VERCEL_ENV === 'preview' && schema === 'public')
    throw new Error('Dashboard previews require an isolated account schema.');
  await db.execute(sql.raw(departmentSchemaSQL(schema)));
}

export async function down(): Promise<void> {
  // Earlier application versions can also use the generated row IDs.
}
