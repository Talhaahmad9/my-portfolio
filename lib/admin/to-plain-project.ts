import { decodeLegacyEscapedContent } from "@/lib/sanitize";

/** A database document as a plain object that can cross to a client component. */
export function toPlainProject<T>(project: T): T {
  return decodeLegacyEscapedContent(JSON.parse(JSON.stringify(project)) as T);
}
