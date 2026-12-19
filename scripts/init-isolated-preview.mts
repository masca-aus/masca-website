// Prepare a branch-specific preview schema. This must never connect the
// preview's CMS schema to the live public collection tables.
import pg from "pg";
import { defaultCarePathways } from "../features/care/carePathwayDefaults.ts";
import { seedCareContent } from "../features/care/seedCareContent.ts";

const schema = process.env.WORKSPACE_PREVIEW_SCHEMA;
if (
  process.env.VERCEL_ENV !== "preview" ||
  !schema ||
  !/^cms_[a-z0-9_]+_preview$/.test(schema)
) {
  throw new Error("A valid branch preview schema is required; refusing to initialize.");
}

const connection = new pg.Client({ connectionString: process.env.DATABASE_URI });
await connection.connect();
let initializeSchema = false;
try {
  await connection.query(`CREATE SCHEMA IF NOT EXISTS "${schema}"`);
  const legacyCarePathways = await connection.query(
    "SELECT 1 FROM information_schema.columns WHERE table_schema = $1 AND table_name = 'care_pathways' AND column_name = 'category'",
    [schema],
  );
  if (legacyCarePathways.rowCount) {
    await connection.query("BEGIN");
    try {
      await connection.query(`
        ALTER TABLE "${schema}"."care_pathways" ADD COLUMN IF NOT EXISTS "parent_id" integer;
        ALTER TABLE "${schema}"."care_pathways" ADD COLUMN IF NOT EXISTS "detail" varchar;
        ALTER TABLE "${schema}"."care_pathways" ADD COLUMN IF NOT EXISTS "link_url" varchar;
        DROP INDEX IF EXISTS "${schema}"."care_pathways_category_idx";
        ALTER TABLE "${schema}"."care_pathways" DROP COLUMN "category";
        DROP TYPE IF EXISTS "${schema}"."enum_care_pathways_category";
        INSERT INTO "${schema}"."care_pathways" ("title", "short_description", "sort_order", "parent_id", "link_url")
        SELECT subsection."title", subsection."detail", subsection."_order" + 1, subsection."_parent_id", subsection."link_url"
        FROM "${schema}"."care_pathways_subsections" AS subsection
        ORDER BY subsection."_parent_id", subsection."_order";
        ALTER TABLE "${schema}"."care_pathways_subsections" DISABLE ROW LEVEL SECURITY;
        DROP TABLE "${schema}"."care_pathways_subsections" CASCADE;
        DO $$ BEGIN
          ALTER TABLE "${schema}"."care_pathways"
            ADD CONSTRAINT "care_pathways_parent_id_care_pathways_id_fk"
            FOREIGN KEY ("parent_id") REFERENCES "${schema}"."care_pathways"("id") ON DELETE SET NULL;
        EXCEPTION WHEN duplicate_object THEN NULL;
        END $$;
        CREATE INDEX IF NOT EXISTS "care_pathways_parent_idx" ON "${schema}"."care_pathways" ("parent_id");
      `);
      await connection.query("COMMIT");
    } catch (error) {
      await connection.query("ROLLBACK");
      throw error;
    }
  }
  const legacySortOrder = await connection.query(
    "SELECT 1 FROM information_schema.columns WHERE table_schema = $1 AND table_name = 'care_pathways' AND column_name = 'sort_order'",
    [schema],
  );
  const carePathwayTable = await connection.query(
    "SELECT 1 FROM information_schema.tables WHERE table_schema = $1 AND table_name = 'care_pathways'",
    [schema],
  );
  if (carePathwayTable.rowCount && legacySortOrder.rowCount) {
    await connection.query(`ALTER TABLE "${schema}"."care_pathways" DROP COLUMN "sort_order"`);
  }
  const entryTypeColumn = await connection.query(
    "SELECT 1 FROM information_schema.columns WHERE table_schema = $1 AND table_name = 'care_pathways' AND column_name = 'entry_type'",
    [schema],
  );
  if (carePathwayTable.rowCount && !entryTypeColumn.rowCount) {
    await connection.query("BEGIN");
    try {
      await connection.query(`
        DO $$ BEGIN
          CREATE TYPE "${schema}"."enum_care_pathways_entry_type" AS ENUM ('parent', 'child');
        EXCEPTION WHEN duplicate_object THEN NULL;
        END $$;
        ALTER TABLE "${schema}"."care_pathways"
          ADD COLUMN IF NOT EXISTS "entry_type" "${schema}"."enum_care_pathways_entry_type";
        UPDATE "${schema}"."care_pathways"
          SET "entry_type" = CASE
            WHEN "parent_id" IS NULL THEN 'parent'::"${schema}"."enum_care_pathways_entry_type"
            ELSE 'child'::"${schema}"."enum_care_pathways_entry_type"
          END
          WHERE "entry_type" IS NULL;
        ALTER TABLE "${schema}"."care_pathways" ALTER COLUMN "entry_type" SET NOT NULL;
      `);
      await connection.query("COMMIT");
    } catch (error) {
      await connection.query("ROLLBACK");
      throw error;
    }
  }
  if (carePathwayTable.rowCount) {
    await connection.query(`
      ALTER TABLE "${schema}"."care_pathways" ADD COLUMN IF NOT EXISTS "header" varchar;
      ALTER TABLE "${schema}"."care_pathways" ADD COLUMN IF NOT EXISTS "icon" varchar;
      CREATE TABLE IF NOT EXISTS "${schema}"."care_pathways_subsections" (
        "id" varchar PRIMARY KEY NOT NULL,
        "_order" integer NOT NULL,
        "_parent_id" integer NOT NULL,
        "title" varchar NOT NULL,
        "short_description" varchar,
        "detail" varchar,
        "image_id" integer
      );
      CREATE TABLE IF NOT EXISTS "${schema}"."care_pathways_subsections_links" (
        "id" varchar PRIMARY KEY NOT NULL,
        "_order" integer NOT NULL,
        "_parent_id" varchar NOT NULL,
        "label" varchar NOT NULL,
        "url" varchar NOT NULL
      );
      ALTER TABLE "${schema}"."care_pathways_subsections_links"
        DROP CONSTRAINT IF EXISTS "care_pathways_subsections_links_parent_id_fk";
      ALTER TABLE "${schema}"."care_pathways_subsections" ALTER COLUMN "id" DROP DEFAULT;
      ALTER TABLE "${schema}"."care_pathways_subsections_links" ALTER COLUMN "id" DROP DEFAULT;
      ALTER TABLE "${schema}"."care_pathways_subsections" ALTER COLUMN "id" TYPE varchar USING "id"::varchar;
      ALTER TABLE "${schema}"."care_pathways_subsections_links" ALTER COLUMN "id" TYPE varchar USING "id"::varchar;
      ALTER TABLE "${schema}"."care_pathways_subsections_links" ALTER COLUMN "_parent_id" TYPE varchar USING "_parent_id"::varchar;
      DROP SEQUENCE IF EXISTS "${schema}"."care_pathways_subsections_id_seq";
      DROP SEQUENCE IF EXISTS "${schema}"."care_pathways_subsections_links_id_seq";
      DO $$ BEGIN
        ALTER TABLE "${schema}"."care_pathways_subsections"
          ADD CONSTRAINT "care_pathways_subsections_parent_id_fk"
          FOREIGN KEY ("_parent_id") REFERENCES "${schema}"."care_pathways"("id") ON DELETE CASCADE;
      EXCEPTION WHEN duplicate_object THEN NULL;
      END $$;
      DO $$ BEGIN
        ALTER TABLE "${schema}"."care_pathways_subsections"
          ADD CONSTRAINT "care_pathways_subsections_image_id_media_id_fk"
          FOREIGN KEY ("image_id") REFERENCES "${schema}"."media"("id") ON DELETE SET NULL;
      EXCEPTION WHEN duplicate_object THEN NULL;
      END $$;
      DO $$ BEGIN
        ALTER TABLE "${schema}"."care_pathways_subsections_links"
          ADD CONSTRAINT "care_pathways_subsections_links_parent_id_fk"
          FOREIGN KEY ("_parent_id") REFERENCES "${schema}"."care_pathways_subsections"("id") ON DELETE CASCADE;
      EXCEPTION WHEN duplicate_object THEN NULL;
      END $$;
      CREATE INDEX IF NOT EXISTS "care_pathways_subsections_order_idx" ON "${schema}"."care_pathways_subsections" ("_order");
      CREATE INDEX IF NOT EXISTS "care_pathways_subsections_parent_idx" ON "${schema}"."care_pathways_subsections" ("_parent_id");
      CREATE INDEX IF NOT EXISTS "care_pathways_subsections_image_idx" ON "${schema}"."care_pathways_subsections" ("image_id");
      CREATE INDEX IF NOT EXISTS "care_pathways_subsections_links_order_idx" ON "${schema}"."care_pathways_subsections_links" ("_order");
      CREATE INDEX IF NOT EXISTS "care_pathways_subsections_links_parent_idx" ON "${schema}"."care_pathways_subsections_links" ("_parent_id");
    `);
  }
  const tables = await connection.query(
    "SELECT count(*)::int AS count FROM information_schema.tables WHERE table_schema = $1",
    [schema],
  );
  initializeSchema = tables.rows[0].count === 0;
  process.env.WORKSPACE_INIT_SCHEMA = initializeSchema ? "true" : "false";
} finally {
  await connection.end();
}

Object.assign(process.env, { NODE_ENV: "development" });
const { getPayload } = await import("payload");
const { default: config } = await import("../payload.config.ts");
const payload = await getPayload({ config });
let bootstrapError: unknown;
try {
  if (payload.db.schemaName !== schema) {
    throw new Error("Payload connected to a different schema; refusing to seed preview content.");
  }

  if (initializeSchema) {
    const { pushSchema } = payload.db.requireDrizzleKit();
    const { apply } = await pushSchema(payload.db.schema, payload.db.drizzle, [schema]);
    await apply();
  }

  if (process.env.WORKSPACE_AUTH_ENABLED === "true") {
    // Never promote an existing user or reset access on a subsequent build.
    const email = process.env.WORKSPACE_BOOTSTRAP_EMAIL;
    if (email !== "admin@masca.org.au") throw new Error("Missing approved preview administrator.");
    const users = await payload.count({ collection: "users", overrideAccess: true });
    if (!users.totalDocs) {
      await payload.create({
        collection: "users",
        overrideAccess: true,
        data: { email, role: "administrator", status: "active", grants: [] } as never,
      });
    }
    const admins = await payload.count({
      collection: "users",
      overrideAccess: true,
      where: { and: [{ role: { equals: "administrator" } }, { status: { equals: "active" } }] },
    });
    if (!admins.totalDocs) throw new Error("No active preview administrator. Review access before deploying.");
  }

  const existing = await payload.find({
    collection: "care-pathways",
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  if (!existing.totalDocs) {
    const seedChildren = async (nodes: typeof defaultCarePathways, parent?: number) => {
      for (const node of nodes) {
        const { children, ...fields } = node;
        const created = await payload.create({
          collection: "care-pathways",
          data: { ...fields, entryType: parent ? "child" : "parent", ...(parent ? { parent } : {}) },
          overrideAccess: true,
        });
        if (children?.length) await seedChildren(children, created.id);
      }
    };
    await seedChildren(defaultCarePathways);
  }
  await seedCareContent({ payload });

  const access = new pg.Client({ connectionString: process.env.DATABASE_URI });
  await access.connect();
  try {
    await access.query(`REVOKE ALL ON SCHEMA "${schema}" FROM PUBLIC, anon, authenticated`);
    const tables = await access.query(
      "SELECT tablename FROM pg_tables WHERE schemaname = $1",
      [schema],
    );
    for (const { tablename } of tables.rows as { tablename: string }[]) {
      if (!/^[a-z0-9_]+$/.test(tablename)) throw new Error("Unexpected table name in the preview schema.");
      await access.query(`ALTER TABLE "${schema}"."${tablename}" ENABLE ROW LEVEL SECURITY`);
      await access.query(`REVOKE ALL ON TABLE "${schema}"."${tablename}" FROM anon, authenticated`);
    }
    const sequences = await access.query(
      "SELECT sequencename FROM pg_sequences WHERE schemaname = $1",
      [schema],
    );
    for (const { sequencename } of sequences.rows as { sequencename: string }[]) {
      if (!/^[a-z0-9_]+$/.test(sequencename)) throw new Error("Unexpected sequence name in the preview schema.");
      await access.query(`REVOKE ALL ON SEQUENCE "${schema}"."${sequencename}" FROM anon, authenticated`);
    }
  } finally {
    await access.end();
  }
  console.log(`Isolated Cares preview schema ${schema} is ready.`);
} catch (error) {
  bootstrapError = error;
  console.error(error);
} finally {
  void payload.db.pool?.end().catch(() => {});
  await payload.destroy();
}
process.exit(bootstrapError ? 1 : 0);
