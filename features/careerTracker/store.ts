import "server-only";
import pg from "pg";
import type { Company, Role, Group } from "./model";
const globals = globalThis as typeof globalThis & { trackerPool?: pg.Pool };
export function trackerDB() {
  if (process.env.VERCEL_ENV === "production") throw Error("Preview only.");
  return (globals.trackerPool ??= new pg.Pool({
    connectionString: process.env.DATABASE_URI,
    max: 3,
    connectionTimeoutMillis: 10000,
  }));
}
export async function loadTracker(includeDrafts = false): Promise<Group[]> {
  const result = await trackerDB().query<Company & { roles: Role[] }>(
    `
    SELECT c.id, c.name, c.industries,
      COALESCE(array_agg(DISTINCT r.data->>'country' ORDER BY r.data->>'country')
        FILTER (WHERE r.data->>'country' IS NOT NULL), c.countries) AS countries, c.revision,
      CASE WHEN c.logo IS NOT NULL THEN '/api/career-tracker/logos/' || c.id || '?v=' || c.revision END AS "logoUrl",
      COALESCE(jsonb_agg(r.data || jsonb_build_object('id',r.id,'companyId',c.id,'revision',r.revision,'published',r.published)
      ORDER BY r.data->>'title', r.id) FILTER (WHERE r.id IS NOT NULL),'[]') AS roles
    FROM career_tracker_preview.companies c LEFT JOIN career_tracker_preview.opportunities r
    ON r.company_id=c.id AND ($1 OR r.published)
    GROUP BY c.id HAVING $1 OR count(r.id)>0 ORDER BY lower(c.name),c.id`,
    [includeDrafts],
  );
  return result.rows;
}
