import "server-only";
import { connectDB } from "@/lib/db/mongo";
import { IResume, ResumeModel } from "@/lib/db/models/Resume";

export function toPlainResume<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export async function getActiveResume(): Promise<IResume | null> {
  await connectDB();
  const resume = await ResumeModel.findOne({ isActive: true }).lean();
  if (!resume) {
    return null;
  }

  return toPlainResume(resume);
}
