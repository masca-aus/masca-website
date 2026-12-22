import type { AdminViewServerProps } from "payload";
import { DefaultTemplate } from "@payloadcms/next/templates";
import { redirect } from "next/navigation";
import {
  mayView,
  mayManage,
  type ApprovedAccount,
} from "@/features/access/workspacePolicy";
import { loadTracker } from "@/features/careerTracker/store";
import { TrackerEditor } from "./TrackerEditor";
export async function TrackerView(props: AdminViewServerProps) {
  const { req, visibleEntities } = props.initPageResult;
  const account = req.user as unknown as ApprovedAccount;
  if (!account) redirect("/admin/login");
  if (!mayView(account, "careers")) redirect("/admin");
  return (
    <DefaultTemplate {...props} req={req} visibleEntities={visibleEntities}>
      <TrackerEditor
        groups={await loadTracker(true)}
        canEdit={mayManage(account, "careers", "National")}
      />
    </DefaultTemplate>
  );
}
