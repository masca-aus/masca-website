import sharp from "sharp";
import { logoInputError } from "./logoInput";

export async function prepareCompanyLogo(file: File): Promise<Buffer | string> {
  const error = logoInputError(file);
  if (error) return error;
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 20_000_000 });
    const { format, pages } = await image.metadata();
    if (!["png", "jpeg", "webp"].includes(format ?? "") || (pages ?? 1) > 1)
      return "Choose a still PNG, JPG or WebP logo.";
    return await image.rotate().resize(256, 256, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 90 }).toBuffer();
  } catch {
    return "This logo could not be opened. Choose another image.";
  }
}
