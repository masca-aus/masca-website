"use server";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { getPayload } from "payload";
import config from "@payload-config";
import { z } from "zod";
import { mayManage, type ApprovedAccount } from "../access/workspacePolicy";
import { companyInput, roleInput } from "./model";
import { prepareCompanyLogo } from "./prepareCompanyLogo";
import { trackerDB } from "./store";

export async function saveTrackerRecord(form: FormData): Promise<string> {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: await headers() });
  if (!mayManage(user as unknown as ApprovedAccount, "careers", "National"))
    return "National Careers editing access is required.";
  const value = (key: string) => String(form.get(key) ?? "");
  const id = value("id"),
    revision = Number(value("revision"));
  if (id && (!z.uuid().safeParse(id).success || !Number.isInteger(revision)))
    return "Invalid record.";
  try {
    let result;
    if (value("kind") === "company") {
      const parsed = companyInput.safeParse({
        name: value("name"),
        industries: form.getAll("industries"),
      });
      if (!parsed.success)
        return "Enter a company name and choose at least one industry.";
      const { name, industries } = parsed.data;
      const file = form.get("logo");
      let logo: Buffer | null = null;
      const hasUpload = file !== null && typeof file !== "string" && (file.size > 0 || file.name !== "");
      if (hasUpload) {
        const prepared = await prepareCompanyLogo(file);
        if (typeof prepared === "string") return prepared;
        logo = prepared;
      }
      const changeLogo = hasUpload || value("removeLogo") === "true";
      result = id
        ? await trackerDB().query(
            `UPDATE career_tracker_preview.companies SET name=$1, industries=$2, revision=revision+1,
             logo=CASE WHEN $5 THEN $6::bytea ELSE logo END WHERE id=$3 AND revision=$4`,
            [name, industries, id, revision, changeLogo, logo],
          )
        : await trackerDB().query(
            "INSERT INTO career_tracker_preview.companies(name,industries,logo) VALUES ($1,$2,$3)",
            [name, industries, logo],
          );
    } else {
      const companyId = value("companyId");
      if (!z.uuid().safeParse(companyId).success) return "Choose a company.";
      const parsed = roleInput.safeParse({
        ...Object.fromEntries(form),
        disciplines: form.getAll("disciplines"),
        published: value("publication") === "Published",
      });
      if (!parsed.success) return parsed.error.issues[0].message;
      const data = parsed.data;
      result = id
        ? await trackerDB().query(
            "UPDATE career_tracker_preview.opportunities SET data=$1,published=$2,revision=revision+1 WHERE id=$3 AND revision=$4 AND company_id=$5",
            [data, data.published, id, revision, companyId],
          )
        : await trackerDB().query(
            "INSERT INTO career_tracker_preview.opportunities(data,published,company_id) VALUES ($1,$2,$3)",
            [data, data.published, companyId],
          );
    }
    if (!result.rowCount)
      return "Another editor changed this record. Refresh before saving.";
  } catch (error) {
    if ((error as { code?: string }).code === "23505")
      return "This company already exists.";
    return "Save failed. Your entries are still here.";
  }
  revalidatePath("/admin/new-career-tracker");
  revalidatePath("/careers/tracker");
  return "";
}
