export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
export const UPLOAD_TOO_LARGE_MESSAGE = "Files must be 4MB or less in total.";

export function isUploadTooLarge(files: File[]): boolean {
  return files.reduce((total, file) => total + file.size, 0) > MAX_UPLOAD_BYTES;
}

export const PROJECT_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
export const PROJECT_IMAGE_TYPES_MESSAGE = "Only JPG, PNG, WebP, and AVIF files are allowed.";
