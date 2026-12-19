import { readFile } from "node:fs/promises";
import { companyInput, roleInput } from "../features/careerTracker/model.ts";
import pg from "pg";
import { trackerDDL } from "../features/careerTracker/schema.ts";
if (process.env.VERCEL_ENV !== "preview")
  throw Error("Tracker setup requires a preview deployment.");
const db = new pg.Client({ connectionString: process.env.DATABASE_URI });
await db.connect();
try {
  await db.query("BEGIN");
  await db.query(
    "SELECT pg_advisory_xact_lock(hashtext('career_tracker_preview'))",
  );
  await db.query(trackerDDL);
  // Import once, even if editors later rename companies or change publication.
  const marker = await db.query(`INSERT INTO career_tracker_preview.imports(source)
    VALUES ('new-career-tracker-210812657-v1') ON CONFLICT DO NOTHING RETURNING source`);
  if (marker.rowCount) {
    const snapshot = JSON.parse(await readFile(new URL("./career-tracker-preview.json", import.meta.url), "utf8"));
    for (const group of snapshot) {
      if (group.roles.length) companyInput.parse(group);
      for (const role of group.roles) roleInput.parse(role);
    }
    // Only insert programs under newly inserted companies. Preserve existing editorial records.
    await db.query(`WITH source AS (
        SELECT * FROM jsonb_to_recordset($1::jsonb)
          AS s(name text, industries text[], countries text[], roles jsonb)
      ), added AS (
        INSERT INTO career_tracker_preview.companies(name,industries,countries)
        SELECT name,industries,countries FROM source ON CONFLICT DO NOTHING RETURNING id,name
      )
      INSERT INTO career_tracker_preview.opportunities(company_id,data,published)
      SELECT added.id, role, true FROM added JOIN source USING(name)
      CROSS JOIN LATERAL jsonb_array_elements(source.roles) AS roles(role)`, [JSON.stringify(snapshot)]);
    // Retire only the two original, untouched sample listings.
    await db.query(`UPDATE career_tracker_preview.opportunities
      SET published=false, data=data || '{"published":false}'::jsonb, revision=revision+1
      WHERE company_id='11988545-9952-439c-b9cb-4b006aef1280' AND revision=1
      AND data->>'link'='example.com' AND data->>'title' IN ('Computer Science Internship','Finance Graduate')`);
  }
  await db.query("COMMIT");
} finally {
  await db.end();
}
