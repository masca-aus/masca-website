"use server";
import { trackerSchema } from "@/features/careerTracker/schema";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { getPayload } from "payload";
import config from "@payload-config";
import { z } from "zod";
import type { PoolClient } from "pg";
import { mayManage, type ApprovedAccount } from "../access/workspacePolicy";
import { companyInput, roleInput, statuses } from "./model";
import { prepareCompanyLogo } from "./prepareCompanyLogo";
import { trackerDB } from "./store";

const stale = "Another editor changed this record. Refresh before saving.";

async function saveCompany(db: PoolClient, form: FormData, id: string, revision: number) {
  const parsed = companyInput.safeParse({
    name: form.get("name"), industries: form.getAll("industries"),
  });
  if (!parsed.success) return "Enter a company name and choose at least one industry.";
  const { name, industries } = parsed.data;
  const file = form.get("logo");
  let logo: Buffer | null = null;
  const hasUpload = file !== null && typeof file !== "string" && (file.size > 0 || file.name !== "");
  if (hasUpload) {
    const prepared = await prepareCompanyLogo(file);
    if (typeof prepared === "string") return prepared;
    logo = prepared;
  }
  if (!id) {
    const created = await db.query<{ id: string }>(
      `INSERT INTO ${trackerSchema}.companies(name,industries,logo) VALUES ($1,$2,$3) RETURNING id`,
      [name, industries, logo],
    );
    if (form.get("kind") === "role") {
      form.set("companyId", created.rows[0].id);
      return saveProgram(db, form, "", 0);
    }
    return "";
  }

  const result = await db.query(
    `UPDATE ${trackerSchema}.companies SET name=$1, industries=$2, revision=revision+1,
     logo=CASE WHEN $3 THEN $4::bytea ELSE logo END WHERE id=$5 AND revision=$6`,
    [name, industries, hasUpload || form.get("removeLogo") === "true", logo, id, revision],
  );
  return result.rowCount ? "" : stale;
}

async function saveProgram(db: PoolClient, form: FormData, id: string, revision: number) {
  const companyId = form.get("companyId");
  if (!z.uuid().safeParse(companyId).success) return "Choose a company.";
  const parsed = roleInput.safeParse({
    ...Object.fromEntries(form), disciplines: form.getAll("disciplines"),
    published: form.get("publication") === "Published",
  });
  if (!parsed.success) return parsed.error.issues[0].message;
  const data = parsed.data;
  const result = id ? await db.query(
    `UPDATE ${trackerSchema}.opportunities SET data=$1,published=$2,revision=revision+1 WHERE id=$3 AND revision=$4 AND company_id=$5`,
    [data, data.published, id, revision, companyId],
  ) : await db.query(
    `INSERT INTO ${trackerSchema}.opportunities(data,published,company_id) VALUES ($1,$2,$3)`,
    [data, data.published, companyId],
  );
  return result.rowCount ? "" : stale;
}

async function quickUpdate(db: PoolClient, form: FormData, id: string, revision: number) {
  const companyId = form.get("companyId");
  if (!id || !z.uuid().safeParse(companyId).success) return "Invalid opportunity.";
  const draft = form.get("kind") === "unpublish";
  const status = z.enum(statuses).or(z.literal("")).safeParse(form.get("status"));
  if (!draft && !status.success) return "Invalid application status.";
  const result = await db.query(
    `UPDATE ${trackerSchema}.opportunities
     SET data = data || $1::jsonb, published = CASE WHEN $2 THEN false ELSE published END,
         revision = revision + 1
     WHERE id = $3 AND company_id = $4 AND revision = $5 AND (NOT published OR $6)`,
    [draft ? { published: false } : { status: status.data }, draft, id, companyId, revision, draft || !!status.data],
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
  const quick = kind === "status" || kind === "unpublish";
  if (!quick && kind !== "company" && kind !== "role") return "Invalid record.";
  const db = await trackerDB().connect();
  try {
    await db.query("BEGIN");
    // Create both records in this transaction so a rejected program leaves no orphan company.
    const inlineCompany = kind === "role" && !id && form.get("newCompany") === "true";
    const error = quick ? await quickUpdate(db, form, id, revision)
      : kind === "company" || inlineCompany
      ? await saveCompany(db, form, id, revision)
      : await saveProgram(db, form, id, revision);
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
  revalidatePath("/");
  return "";
}
