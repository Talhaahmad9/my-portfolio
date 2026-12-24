import "server-only";
import { requireAdmin } from "@/lib/admin/require-admin";
import { connectDB } from "@/lib/db/mongo";
import { IProject, ProjectModel } from "@/lib/db/models/Project";
import { decodeLegacyEscapedContent } from "@/lib/sanitize";

export function toPlainProject<T>(project: T): T {
  return decodeLegacyEscapedContent(JSON.parse(JSON.stringify(project)) as T);
}

export async function getProjects(): Promise<IProject[]> {
  await requireAdmin();
  await connectDB();
  const projects = await ProjectModel.find({}).sort({ order: 1 }).lean();
  return toPlainProject(projects);
}
