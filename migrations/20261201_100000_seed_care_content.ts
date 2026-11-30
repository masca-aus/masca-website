import type { MigrateUpArgs } from '@payloadcms/db-postgres'
import { seedCareContent } from '../features/care/seedCareContent.ts'

// Copies the wording, helplines, state links, category labels and icons, and
// the Healthcare tabs that the public Cares page already shows into the CMS.
// Fills blanks only, so it is safe on a database editors have already used.
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const { page, pathways } = await seedCareContent({ payload, req })
  payload.logger.info(`Cares content seeded: page ${page ? 'filled' : 'already complete'}, ${pathways} categories/topics filled.`)
}

export async function down(): Promise<void> {
  // Seeded content is indistinguishable from editor content once saved, so
  // there is nothing safe to remove.
}
