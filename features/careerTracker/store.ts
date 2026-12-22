import { trackerSchema } from "@/features/careerTracker/schema";
import "server-only";
import pg from "pg";
import type { Company, Role, Group } from "./model";
const globals = globalThis as typeof globalThis & { trackerPool?: pg.Pool };
export function trackerDB() {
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
    FROM ${trackerSchema}.companies c LEFT JOIN ${trackerSchema}.opportunities r
    ON r.company_id=c.id AND ($1 OR r.published)
    GROUP BY c.id HAVING $1 OR count(r.id)>0 ORDER BY lower(c.name),c.id`,
    [includeDrafts],
  );
  return result.rows;
}

export async function trackerTotals() {
  const { rows } = await trackerDB().query<{ published: number; drafts: number }>(
    `SELECT count(*) FILTER (WHERE published)::int AS published,
            count(*) FILTER (WHERE NOT published)::int AS drafts
     FROM ${trackerSchema}.opportunities`,
  );
  return rows[0];
}
