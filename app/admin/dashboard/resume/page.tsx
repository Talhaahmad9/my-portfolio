import { requireAdminPage } from "@/lib/admin/require-admin";
import { getAllResumes } from "@/lib/admin/queries/resume";
import { getActiveResume } from "@/lib/public/resume";
import ResumeTab from "@/components/admin/ResumeTab";

export default async function ResumePage() {
  await requireAdminPage();

  const [activeResume, resumes] = await Promise.all([getActiveResume(), getAllResumes()]);

  return <ResumeTab activeResume={activeResume} resumes={resumes} />;
}
