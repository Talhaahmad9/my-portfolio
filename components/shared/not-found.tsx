import type { Metadata } from "next";
import ButtonLink from "@/components/shared/button-link";

export const notFoundMetadata: Metadata = {
  title: "Page not found | Talha Ahmad",
  robots: { index: false, follow: false },
};

export default function NotFoundContent() {
  return (
    <main className="min-h-screen px-gutter pt-40 pb-section text-body break-words">
      <div className="mx-auto max-w-[800px]">
        <h1 className="text-headline text-balance text-text">This page doesn&apos;t exist</h1>
        <p className="mt-4 text-lead text-text-soft">The address may be old or mistyped.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/" variant="solid">
            Go to the home page
          </ButtonLink>
          <ButtonLink href="/#work">See my work</ButtonLink>
        </div>
      </div>
    </main>
  );
}
