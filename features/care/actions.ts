"use server";
import { headers } from "next/headers";
import { getPayload } from "payload";
import config from "@payload-config";
import { mayEditArea, type ApprovedAccount } from "../access/workspacePolicy";
import { caresSchema } from "./schema";
import { loadCares, caresDB } from "./store";
import { applyChange, type Change } from "./changes";

export async function saveCares(change: Change, revision: number) {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: await headers() });
  if (!mayEditArea(user as unknown as ApprovedAccount, "care-pathways"))
    return "Cares editing access is required.";
  const stale =
    "Another editor saved changes. Copy your edits and reload the page before saving.";
  const snapshot = await loadCares();
  if (snapshot.revision !== revision) return stale;
  const content = applyChange(snapshot.content, change);
  if (!content) return "Check your entries and try again.";
  const result = await caresDB().query(
    `UPDATE ${caresSchema}.library SET content=$1::jsonb,revision=revision+1 WHERE id=1 AND revision=$2`,
    [JSON.stringify(content), revision],
  );
  return result.rowCount === 1 ? "" : stale;
}
