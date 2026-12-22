import sharp from "sharp";
import { expect, it } from "vitest";
import { maxLogoBytes } from "@/features/careerTracker/logoInput";
import { prepareCompanyLogo } from "@/features/careerTracker/prepareCompanyLogo";

it("fits a transparent landscape logo inside the thumbnail without cropping", async () => {
  const png = await sharp({ create: { width: 800, height: 200, channels: 4, background: "#00aa0080" } }).png().toBuffer();
  const result = await prepareCompanyLogo(new File([new Uint8Array(png)], "employer.png", { type: "image/png" }));
  expect(Buffer.isBuffer(result)).toBe(true);
  expect(await sharp(result as Buffer).metadata()).toMatchObject({ format: "webp", width: 256, height: 64, hasAlpha: true });
});

it("rejects unsupported, corrupt, empty and oversized files", async () => {
  const file = (content: BlobPart, type: string) => new File([content], "logo", { type });
  expect(await prepareCompanyLogo(file("<svg/>", "image/svg+xml"))).toContain("PNG, JPG or WebP");
  expect(await prepareCompanyLogo(file("broken", "image/png"))).toContain("could not be opened");
  expect(await prepareCompanyLogo(file("", "image/png"))).toContain("empty");
  expect(await prepareCompanyLogo(file(new Uint8Array(maxLogoBytes + 1), "image/png"))).toContain("768 KB");
});
