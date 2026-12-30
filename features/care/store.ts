import "server-only";
import { cache } from "react";
import pg from "pg";
import { initialContent } from "./seed";
import { caresSchema } from "./schema";
import { publicContent, type Snapshot } from "./library";

const globals = globalThis as typeof globalThis & { caresPool?: pg.Pool };
export function caresDB() {
  return (globals.caresPool ??= new pg.Pool({
    connectionString: process.env.DATABASE_URI,
    max: 2,
    connectionTimeoutMillis: 8000,
  }));
}

// Keep the initial guides in source until the first committee edit. Subsequent
// deploys never overwrite the committee's saved library.
export async function loadCares(): Promise<Snapshot> {
  const { rows } = await caresDB().query<Snapshot>(
    `SELECT revision,content FROM ${caresSchema}.library WHERE id=1`,
  );
  if (!rows.length) throw Error("Cares library is missing.");
  return {
    revision: rows[0].revision,
    content: rows[0].content ?? initialContent,
  };
}

export const loadPublicCares = cache(async () => {
  if (!process.env.DATABASE_URI && !process.env.VERCEL_ENV)
    return publicContent(initialContent);
  return publicContent((await loadCares()).content);
});
