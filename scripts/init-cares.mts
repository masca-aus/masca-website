import pg from "pg";
import { caresDDL, caresSchema } from "../features/care/schema.ts";
if (
  !["preview", "production"].includes(process.env.VERCEL_ENV ?? "") ||
  !process.env.DATABASE_URI
)
  throw Error("Cares setup requires a deployment database.");
const db = new pg.Client({ connectionString: process.env.DATABASE_URI });
await db.connect();
try {
  await db.query("BEGIN");
  await db.query("SELECT pg_advisory_xact_lock(hashtext($1))", [caresSchema]);
  await db.query(caresDDL);
  await db.query("COMMIT");
} finally {
  await db.end();
}
