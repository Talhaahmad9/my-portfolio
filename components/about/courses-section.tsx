import Link from "next/link";
import type { PublicCertification } from "@/lib/public/certifications";
import { coursesSentence } from "@/lib/public/courses";

export default function CoursesSection({ certifications }: { certifications: PublicCertification[] }) {
  if (!certifications.length) return null;

  return (
    <section id="certifications" className="relative px-gutter pb-section">
      <div className="mx-auto max-w-[1400px]">
        <h2 className="text-[28px] font-extrabold tracking-[-0.025em] text-text">Courses</h2>
        <p className="mt-3 max-w-[52ch] text-lead text-text-soft">
          {coursesSentence(certifications).map((part) =>
            typeof part === "string" ? (
              part
            ) : (
              <Link
                key={part.publicId}
                href={`/certificates/${part.publicId}`}
                // Padding on inline text makes it easier to tap without moving the lines.
                className="py-2 underline decoration-orange underline-offset-4 transition-colors hover:text-orange"
              >
                {part.label}
              </Link>
            )
          )}
        </p>
      </div>
    </section>
  );
}
