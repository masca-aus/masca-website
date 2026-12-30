import { loadPublicCares } from "@/features/care/store";
import { carePage, helplineVCard } from "@/features/care/publicCarePage";

// "Save contact" on the Cares page: builds the vCard from the helpline the
// editor entered, so a changed number never leaves a stale file behind.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const { helplines } = carePage((await loadPublicCares()).rows);
  const helpline = helplines.find((item) => item.id === id);
  if (!helpline) return new Response("Contact not found.", { status: 404 });

  const filename =
    helpline.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "contact";
  return new Response(helplineVCard(helpline), {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}.vcf"`,
      "Cache-Control": "no-store",
    },
  });
}
