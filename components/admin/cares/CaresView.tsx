import type { AdminViewServerProps } from "payload";
import { DefaultTemplate } from "@payloadcms/next/templates";
import { redirect } from "next/navigation";
import {
  mayEditArea,
  type ApprovedAccount,
} from "@/features/access/workspacePolicy";
import { loadCares } from "@/features/care/store";
import Board from "./Board";
export async function CaresView(props: AdminViewServerProps) {
  const { req, visibleEntities } = props.initPageResult;
  if (!req.user) redirect("/admin/login");
  if (!mayEditArea(req.user as unknown as ApprovedAccount, "care-pathways"))
    redirect("/admin");
  return (
    <DefaultTemplate {...props} req={req} visibleEntities={visibleEntities}>
      <Board initial={await loadCares()} />
    </DefaultTemplate>
  );
}
