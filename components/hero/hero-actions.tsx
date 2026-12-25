"use client";

import { useState } from "react";
import { Download, FolderGit2, Mail } from "lucide-react";
import { EMAIL, GITHUB_URL } from "@/lib/config";
import { getDownloadFilename } from "@/lib/getDownloadFilename";
import { downloadFile } from "@/utils/downloadFile";
import InlineLoader from "@/components/shared/InlineLoader";
import ButtonLink from "@/components/shared/button-link";

// ─── CTA Buttons (client island for hover animations) ─────────────────────────

interface HeroActionsProps {
  resumeUrl: string | null;
  resumeLabel?: string | null;
  ctaPrimaryText?: string;
  ctaPrimaryHref?: string;
  ctaSecondaryText?: string;
  ctaSecondaryHref?: string;
}

export default function HeroActions({
  resumeUrl,
  resumeLabel,
  ctaPrimaryText = "Hire Me",
  ctaPrimaryHref = `mailto:${EMAIL}`,
  ctaSecondaryText = "View my work",
  ctaSecondaryHref = "#work",
}: HeroActionsProps) {
  const [loading, setLoading] = useState(false);
  const filename = getDownloadFilename(resumeLabel ?? null, resumeUrl ?? null);

  async function handleDownload(e: React.MouseEvent<HTMLAnchorElement>) {
    if (!resumeUrl) return;
    e.preventDefault();
    setLoading(true);
    try {
      await downloadFile('/api/resume/download', filename);
    } catch (err) {
      console.error(err);
      // Fallback: open in new tab if fetch/download fails
      window.open('/api/resume/download', "_blank");
      // show an alert as a lightweight fallback notification
      try { alert('Download failed — opening in a new tab.'); } catch {};
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="mt-8 flex flex-wrap items-center justify-start gap-3">
      <ButtonLink variant="solid" href={ctaPrimaryHref}>
        <Mail className="h-4 w-4" aria-hidden="true" />
        {ctaPrimaryText}
      </ButtonLink>

      {resumeUrl && (
        <ButtonLink
          href="/api/resume/download"
          // same-origin download endpoint will provide Content-Disposition
          target="_blank"
          rel="noopener noreferrer"
          download={filename}
          onClick={handleDownload}
          aria-busy={loading}
          className={loading ? "pointer-events-none opacity-80" : ""}
        >
          {loading ? (
            <InlineLoader size={18} />
          ) : (
            <>
              <Download className="h-4 w-4" aria-hidden="true" />
              Download CV
            </>
          )}
        </ButtonLink>
      )}

      <ButtonLink href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
        <FolderGit2 className="h-4 w-4" aria-hidden="true" />
        GitHub
      </ButtonLink>

      <ButtonLink href={ctaSecondaryHref}>{ctaSecondaryText}</ButtonLink>
    </div>
  );
}
