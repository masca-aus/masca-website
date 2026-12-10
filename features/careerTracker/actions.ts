"use server";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { getPayload } from "payload";
import config from "@payload-config";
import { z } from "zod";
import type { PoolClient } from "pg";
import { mayManage, type ApprovedAccount } from "../access/workspacePolicy";
import { companyInput, roleInput, type Company } from "./model";
import { prepareCompanyLogo } from "./prepareCompanyLogo";
import { trackerDB } from "./store";

const stale = "Another editor changed this record. Refresh before saving.";

async function saveCompany(db: PoolClient, form: FormData, id: string, revision: number) {
  const parsed = companyInput.safeParse({
    name: form.get("name"), industries: form.getAll("industries"), countries: form.getAll("countries"),
  });
  if (!parsed.success) return parsed.error.issues[0].path[0] === "countries"
    ? "Choose at least one company location." : "Enter a company name and choose at least one industry.";
  const { name, industries, countries } = parsed.data;
  const file = form.get("logo");
  let logo: Buffer | null = null;
  const hasUpload = file !== null && typeof file !== "string" && (file.size > 0 || file.name !== "");
  if (hasUpload) {
    const prepared = await prepareCompanyLogo(file);
    if (typeof prepared === "string") return prepared;
    logo = prepared;
  }
  if (!id) {
    await db.query(
      "INSERT INTO career_tracker_preview.companies(name,industries,countries,logo) VALUES ($1,$2,$3,$4)",
      [name, industries, countries, logo],
    );
    return "";
  }

  // Company and opportunity writers take the same parent lock before checking locations.
  const locked = await db.query("SELECT id FROM career_tracker_preview.companies WHERE id=$1 AND revision=$2 FOR UPDATE", [id, revision]);
  if (!locked.rowCount) return stale;
  const inUse = await db.query<{ country: string }>(
    `SELECT data->>'country' AS country FROM career_tracker_preview.opportunities
     WHERE company_id=$1 AND NOT (data->>'country'=ANY($2::text[])) LIMIT 1`, [id, countries],
  );
  if (inUse.rowCount) return `A program still uses ${inUse.rows[0].country}. Keep that country or change the program’s location first.`;
  await db.query(
    `UPDATE career_tracker_preview.companies SET name=$1, industries=$2, countries=$3, revision=revision+1,
     logo=CASE WHEN $4 THEN $5::bytea ELSE logo END WHERE id=$6`,
    [name, industries, countries, hasUpload || form.get("removeLogo") === "true", logo, id],
  );
  return "";
}

async function saveProgram(db: PoolClient, form: FormData, id: string, revision: number) {
  const companyId = form.get("companyId");
  if (!z.uuid().safeParse(companyId).success) return "Choose a company.";
  const company = await db.query<Pick<Company, "countries">>(
    "SELECT countries FROM career_tracker_preview.companies WHERE id=$1 FOR UPDATE", [companyId],
  );
  const locations = company.rows[0]?.countries;
  if (!locations?.length) return "Set the company’s location before saving a program.";
  const selected = form.get("country");
  const country = locations.length === 1 ? locations[0] : locations.find((value) => value === selected);
  if (!country || (selected && selected !== country)) return "Choose a location offered by this company.";
  const parsed = roleInput.safeParse({
    ...Object.fromEntries(form), country, disciplines: form.getAll("disciplines"),
    published: form.get("publication") === "Published",
  });
  if (!parsed.success) return parsed.error.issues[0].message;
  const data = parsed.data;
  const result = id ? await db.query(
    "UPDATE career_tracker_preview.opportunities SET data=$1,published=$2,revision=revision+1 WHERE id=$3 AND revision=$4 AND company_id=$5",
    [data, data.published, id, revision, companyId],
  ) : await db.query(
    "INSERT INTO career_tracker_preview.opportunities(data,published,company_id) VALUES ($1,$2,$3)",
    [data, data.published, companyId],
  );
  return result.rowCount ? "" : stale;
}

export async function saveTrackerRecord(form: FormData): Promise<string> {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: await headers() });
  if (!mayManage(user as unknown as ApprovedAccount, "careers", "National")) return "National Careers editing access is required.";
  const id = String(form.get("id") ?? "");
  const revision = Number(form.get("revision"));
  if (id && (!z.uuid().safeParse(id).success || !Number.isInteger(revision))) return "Invalid record.";
  const kind = form.get("kind");
  if (kind !== "company" && kind !== "role") return "Invalid record.";
  const db = await trackerDB().connect();
  try {
    await db.query("BEGIN");
    const error = kind === "company" ? await saveCompany(db, form, id, revision) : await saveProgram(db, form, id, revision);
    if (error) {
      await db.query("ROLLBACK");
      return error;
    }
    await db.query("COMMIT");
  } catch (error) {
    await db.query("ROLLBACK");
    if ((error as { code?: string }).code === "23505") return "This company already exists.";
    return "Save failed. Your entries are still here.";
  } finally {
    db.release();
  }
  revalidatePath("/admin/new-career-tracker");
  revalidatePath("/careers/tracker");
  return "";
}
