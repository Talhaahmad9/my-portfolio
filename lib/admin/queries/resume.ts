import "server-only";
import { requireAdmin } from "@/lib/admin/require-admin";
import { connectDB } from "@/lib/db/mongo";
import { IResume, ResumeModel } from "@/lib/db/models/Resume";
import { toPlainResume } from "@/lib/public/resume";

export async function getAllResumes(): Promise<IResume[]> {
  await requireAdmin();
  await connectDB();
  const resumes = await ResumeModel.find({}).sort({ uploadedAt: -1 }).lean();
  return toPlainResume(resumes);
}
