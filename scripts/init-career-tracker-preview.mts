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
  // Seed once. Rebuilding must never overwrite editorial changes.
  const seed =
    await db.query(`INSERT INTO career_tracker_preview.companies(id,name,industries,countries)
    VALUES ('11988545-9952-439c-b9cb-4b006aef1280','Example employer (demo)',ARRAY['Banking and Finance','Technology'],ARRAY['Malaysia','Australia'])
    ON CONFLICT DO NOTHING RETURNING id`);
  if (seed.rowCount) {
    for (const [program, country, discipline, status] of [
      ["Internship", "Australia", "Computer Science", "Open"],
      ["Graduate", "Malaysia", "Finance", "Rolling"],
    ]) {
      const data = {
        title: discipline + " " + program,
        country,
        program,
        disciplines: [discipline],
        status,
        deadline: "",
        link: "example.com",
        published: true,
      };
      await db.query(
        "INSERT INTO career_tracker_preview.opportunities(company_id,data,published) VALUES ($1,$2,true)",
        [seed.rows[0].id, data],
      );
    }
  }
  await db.query("COMMIT");
} finally {
  await db.end();
}
