// Leave room for the other fields in the server action's 1 MiB request body.
export const maxLogoBytes = 768 * 1024;
export const logoTypes = ["image/jpeg", "image/png", "image/webp"];

export function logoInputError(file: File) {
  if (!logoTypes.includes(file.type)) return "Choose a PNG, JPG or WebP logo.";
  if (!file.size) return "This file is empty. Choose another logo.";
  if (file.size > maxLogoBytes) return "Choose a logo of 768 KB or smaller.";
  return "";
}
