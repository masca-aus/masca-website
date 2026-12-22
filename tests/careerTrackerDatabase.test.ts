import pg from "pg";
import sharp from "sharp";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { saveTrackerRecord } from "@/features/careerTracker/actions";
import { loadTracker } from "@/features/careerTracker/store";
import { trackerDDL } from "@/features/careerTracker/schema";
import { GET } from "@/app/api/career-tracker/logos/[id]/route";

const auth = vi.hoisted(() => vi.fn());
vi.mock("server-only", () => ({}));
vi.mock("payload", () => ({ getPayload: async () => ({ auth }) }));
vi.mock("@payload-config", () => ({ default: {} }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

const url = process.env.MASCA_TRACKER_TEST_DATABASE_URI;
describe.runIf(!!url)("tracker company and logo lifecycle in disposable Postgres", () => {
  const globals = globalThis as typeof globalThis & { trackerPool?: pg.Pool };
  const editor = { email: "editor@masca.org.au", role: "editor", status: "active", grants: [{ area: "careers", scope: "National" }] };
  let db: pg.Pool;
  beforeAll(async () => {
    const target = new URL(url!);
    if (target.hostname !== "127.0.0.1" || target.pathname !== "/masca_tracker_qa") throw Error("Use a disposable tracker database.");
    db = globals.trackerPool = new pg.Pool({ connectionString: url });
    // The fixture uses a fresh database with the pre-logo companies table.
    await db.query(`CREATE SCHEMA career_tracker_preview;
      CREATE TABLE career_tracker_preview.companies (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, industries text[] NOT NULL, revision integer NOT NULL DEFAULT 1
      );
      INSERT INTO career_tracker_preview.companies (name,industries) VALUES ('Legacy',ARRAY['Technology']);
      CREATE TABLE career_tracker_preview.opportunities (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL REFERENCES career_tracker_preview.companies(id),
        data jsonb NOT NULL, published boolean NOT NULL DEFAULT false, revision integer NOT NULL DEFAULT 1
      );
      INSERT INTO career_tracker_preview.opportunities(company_id,data)
      SELECT id,jsonb_build_object('country',country) FROM career_tracker_preview.companies, unnest(ARRAY['Australia','Malaysia']) country;
      DO $$ BEGIN CREATE ROLE anon; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
      DO $$ BEGIN CREATE ROLE authenticated; EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);
    await db.query(trackerDDL);
    await db.query(trackerDDL);
    auth.mockResolvedValue({ user: editor });
  });
  afterAll(async () => {
    delete globals.trackerPool;
    await db?.end();
  });

  it("keeps logo saves atomic and serves draft-only logos only to CMS viewers", async () => {
    expect((await loadTracker(true))[0]).toMatchObject({ name: "Legacy", countries: ["Australia", "Malaysia"], logoUrl: null });
    const company = new FormData();
    company.set("kind", "company");
    company.set("name", "Logo test");
    company.append("industries", "Technology");
    async function upload(color: string) {
      const png = await sharp({ create: { width: 64, height: 32, channels: 4, background: color } }).png().toBuffer();
      return new File([new Uint8Array(png)], "logo.png", { type: "image/png" });
    }
    company.set("logo", await upload("blue"));
    expect(await saveTrackerRecord(company)).toBe("");
    const saved = (await loadTracker(true)).find((group) => group.name === "Logo test")!;
    const logo = () => GET(new Request("https://example.org" + saved.logoUrl), { params: Promise.resolve({ id: saved.id }) });
    const bytes = async () => Buffer.from(await (await logo()).arrayBuffer());
    const original = await bytes();
    expect(await sharp(original).metadata()).toMatchObject({ format: "webp", width: 64, height: 32 });
    expect(await loadTracker()).toEqual([]);
    auth.mockResolvedValue({ user: null });
    expect((await logo()).status).toBe(404);
    auth.mockResolvedValue({ user: editor });

    company.set("id", saved.id);
    company.set("revision", "1");
    company.delete("logo");
    expect(await saveTrackerRecord(company)).toBe("");
    expect((await bytes()).equals(original)).toBe(true);
    company.set("logo", await upload("red"));
    expect(await saveTrackerRecord(company)).toContain("Another editor");
    expect((await bytes()).equals(original)).toBe(true);
    company.set("revision", "2");
    expect(await saveTrackerRecord(company)).toBe("");
    expect((await bytes()).equals(original)).toBe(false);

    const role = new FormData();
    for (const [key, value] of Object.entries({ kind: "role", companyId: saved.id, title: "Draft role", country: "Australia", state: "Victoria",
      program: "Internship", disciplines: "Computer Science", status: "Open", deadline: "Varies by role", link: "example.com", publication: "Draft" })) role.set(key, value);
    expect(await saveTrackerRecord(role)).toBe("");
    expect(await loadTracker()).toEqual([]);
    const draft = (await loadTracker(true)).find((group) => group.id === saved.id)!.roles[0];
    expect(draft).toMatchObject({ country: "Australia", state: "Victoria", deadline: "Varies by role" });
    role.set("id", draft.id);
    role.set("revision", "1");
    role.set("publication", "Published");
    expect(await saveTrackerRecord(role)).toBe("");
    expect((await loadTracker())[0].roles[0].published).toBe(true);
    auth.mockResolvedValue({ user: null });
    expect((await logo()).status).toBe(200);
    expect(await saveTrackerRecord(company)).toContain("editing access");
    auth.mockResolvedValue({ user: editor });
    role.set("revision", "2");
    role.set("status", "Closed");
    expect(await saveTrackerRecord(role)).toBe("");
    expect((await loadTracker())[0].roles[0].status).toBe("Closed");
    role.set("revision", "3");
    role.set("publication", "Draft");
    expect(await saveTrackerRecord(role)).toBe("");
    expect(await loadTracker()).toEqual([]);

    company.set("revision", "3");
    company.delete("logo");
    role.set("revision", "4");
    role.set("country", "Malaysia");
    expect(await saveTrackerRecord(role)).toContain("state or territory");
    role.set("state", "Selangor");
    expect(await saveTrackerRecord(role)).toBe("");
    expect((await loadTracker(true)).find((group) => group.id === saved.id)?.countries).toEqual(["Malaysia"]);
    company.set("removeLogo", "true");
    expect(await saveTrackerRecord(company)).toBe("");
    expect((await logo()).status).toBe(404);
  });

  it("rolls back an inline company on failure and saves both records on retry", async () => {
    const record = new FormData();
    for (const [key, value] of Object.entries({ kind: "role", newCompany: "true", name: "Inline employer",
      industries: "Technology", title: "First program", program: "Graduate", country: "Australia",
      disciplines: "Computer Science", deadline: "", status: "Open", publication: "Published", link: "" })) record.set(key, value);
    expect(await saveTrackerRecord(record)).toContain("Publishing requires");
    expect((await loadTracker(true)).some((group) => group.name === "Inline employer")).toBe(false);
    record.set("link", "example.com");
    expect(await saveTrackerRecord(record)).toBe("");
    expect((await loadTracker()).find((group) => group.name === "Inline employer")?.roles[0].title).toBe("First program");
  });

  it("limits quick changes to the requested field and rejects stale Undo", async () => {
    const create = new FormData();
    for (const [key, value] of Object.entries({ kind: "role", newCompany: "true", name: "Quick employer",
      industries: "Technology", title: "Quick program", program: "Graduate", country: "Malaysia",
      disciplines: "Finance", deadline: "May 2027", status: "Rolling", publication: "Published", link: "example.com" })) create.set(key, value);
    expect(await saveTrackerRecord(create)).toBe("");
    const read = async (all = false) => (await loadTracker(all)).find((g) => g.name === "Quick employer")?.roles[0];
    const original = (await read())!;
    const patch = new FormData();
    patch.set("kind", "status");
    patch.set("companyId", original.companyId);
    patch.set("id", original.id);
    patch.set("revision", "1");
    patch.set("status", "Closed");
    patch.set("publication", "Draft");
    expect(await saveTrackerRecord(patch)).toBe("");
    expect(await read()).toEqual({ ...original, revision: 2, status: "Closed" });
    patch.set("status", "Rolling");
    expect(await saveTrackerRecord(patch)).toContain("Another editor");
    patch.set("revision", "2");
    expect(await saveTrackerRecord(patch)).toBe("");
    expect(await read()).toEqual({ ...original, revision: 3 });
    patch.set("revision", "3");
    patch.set("kind", "unpublish");
    expect(await saveTrackerRecord(patch)).toBe("");
    expect(await read()).toBeUndefined();
    expect(await read(true)).toEqual({ ...original, revision: 4, published: false });
  });
});
