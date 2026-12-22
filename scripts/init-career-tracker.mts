import { readFile } from "node:fs/promises";
import { companyInput, roleInput } from "../features/careerTracker/model.ts";
import pg from "pg";
import { trackerDDL, trackerSchema } from "../features/careerTracker/schema.ts";
if (!["preview", "production"].includes(process.env.VERCEL_ENV ?? "") || !process.env.DATABASE_URI)
  throw Error("Tracker setup requires a deployment database.");
const db = new pg.Client({ connectionString: process.env.DATABASE_URI });
await db.connect();
try {
  await db.query("BEGIN");
  await db.query(
    "SELECT pg_advisory_xact_lock(hashtext($1))", [trackerSchema],
  );
  await db.query(trackerDDL);
  // Import once, even if editors later rename companies or change publication.
  const marker = await db.query(`INSERT INTO ${trackerSchema}.imports(source)
    VALUES ('career-tracker-210812657-release-v1') ON CONFLICT DO NOTHING RETURNING source`);
  if (marker.rowCount) {
    const snapshot = JSON.parse(await readFile(new URL("./career-tracker-release.json", import.meta.url), "utf8"));
    for (const group of snapshot) {
      if (group.roles.length) companyInput.parse(group);
      for (const role of group.roles) roleInput.parse(role);
    }
    // Only insert programs under newly inserted companies. Preserve existing editorial records.
    await db.query(`WITH source AS (
        SELECT * FROM jsonb_to_recordset($1::jsonb)
          AS s(name text, industries text[], countries text[], roles jsonb)
      ), added AS (
        INSERT INTO ${trackerSchema}.companies(name,industries,countries)
        SELECT name,industries,countries FROM source ON CONFLICT DO NOTHING RETURNING id,name
      )
      INSERT INTO ${trackerSchema}.opportunities(company_id,data,published)
      SELECT added.id, role, true FROM added JOIN source USING(name)
      CROSS JOIN LATERAL jsonb_array_elements(source.roles) AS roles(role)`, [JSON.stringify(snapshot)]);
  }
  await db.query("COMMIT");
} finally {
  await db.end();
}
