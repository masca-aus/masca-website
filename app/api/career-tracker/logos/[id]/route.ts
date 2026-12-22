import { trackerSchema } from "@/features/careerTracker/schema";
import { getPayload } from "payload";
import config from "@payload-config";
import { z } from "zod";
import { mayView, type ApprovedAccount } from "@/features/access/workspacePolicy";
import { trackerDB } from "@/features/careerTracker/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
  const missing = () => new Response(null, { status: 404, headers });
  if (!z.uuid().safeParse(id).success) return missing();

  const { rows } = await trackerDB().query<{ logo: Buffer; published: boolean }>(
    `SELECT c.logo, EXISTS(SELECT 1 FROM ${trackerSchema}.opportunities r
       WHERE r.company_id=c.id AND r.published) AS published
     FROM ${trackerSchema}.companies c WHERE c.id=$1 AND c.logo IS NOT NULL`,
    [id],
  );
  const company = rows[0];
  if (!company) return missing();
  if (!company.published) {
    const payload = await getPayload({ config });
    const { user } = await payload.auth({ headers: request.headers });
    if (!mayView(user as unknown as ApprovedAccount, "careers")) return missing();
  }
  return new Response(new Uint8Array(company.logo), { headers: { ...headers, "Content-Type": "image/webp" } });
}
