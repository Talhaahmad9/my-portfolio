import "server-only";
import { isUploadTooLarge, UPLOAD_TOO_LARGE_MESSAGE } from "@/lib/upload-limits";

const EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "application/pdf": "pdf",
};

export type FileType = keyof typeof EXTENSIONS;

export interface CheckedFile {
  buffer: Buffer;
  type: FileType;
  extension: string;
  baseName: string;
}

function isAvif(buffer: Buffer): boolean {
  if (buffer.toString("latin1", 4, 8) !== "ftyp") return false;
  const end = Math.min(buffer.readUInt32BE(0), buffer.length);
  // Bytes 8-11 are the major brand, 12-15 a version, then the compatible brands.
  for (let offset = 8; offset + 4 <= end; offset += offset === 8 ? 8 : 4) {
    const brand = buffer.toString("latin1", offset, offset + 4);
    if (brand === "avif" || brand === "avis") return true;
  }
  return false;
}

export function detectFileType(buffer: Buffer): FileType | null {
  const head = buffer.toString("latin1", 0, 12);
  if (head.startsWith("\xFF\xD8\xFF")) return "image/jpeg";
  if (head.startsWith("\x89PNG\r\n\x1A\n")) return "image/png";
  if (head.startsWith("RIFF") && head.slice(8) === "WEBP") return "image/webp";
  if (head.startsWith("%PDF-")) return "application/pdf";
  return isAvif(buffer) ? "image/avif" : null;
}

// Checks total size and first bytes of every file before the caller uploads any of them.
export async function readUploads(
  files: File[],
  allowed: readonly string[],
  typeMessage: string
): Promise<CheckedFile[]> {
  if (isUploadTooLarge(files)) throw new Error(UPLOAD_TOO_LARGE_MESSAGE);

  return Promise.all(
    files.map(async (file) => {
      const buffer = Buffer.from(await file.arrayBuffer());
      const type = detectFileType(buffer);
      if (!type || !allowed.includes(type)) throw new Error(typeMessage);

      const baseName = file.name.replace(/\.[^.]*$/, "").replace(/[^a-zA-Z0-9._-]/g, "-");
      return { buffer, type, extension: EXTENSIONS[type], baseName: baseName || "file" };
    })
  );
}
