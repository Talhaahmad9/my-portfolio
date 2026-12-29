"use client";

import ButtonLink from "@/components/shared/button-link";
import { EMAIL } from "@/lib/config";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="min-h-screen px-gutter pt-40 pb-section text-body break-words">
      <div className="mx-auto max-w-[800px]">
        <h1 className="text-headline text-balance text-text">Something went wrong</h1>
        <p className="mt-4 text-lead text-text-soft">Try again in a moment, or email me at {EMAIL}.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => retry()}
            className="inline-flex min-h-[52px] cursor-pointer items-center justify-center rounded-button border-[1.5px] border-orange bg-orange px-[22px] py-[13px] text-body font-bold! text-on-orange transition-colors hover:border-orange-hover hover:bg-orange-hover"
          >
            Try again
          </button>
          <ButtonLink href="/">Go to the home page</ButtonLink>
        </div>
      </div>
    </main>
  );
}
