"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

/** A side panel that is open while the address is `href`, so back and forward close and reopen it. */
export default function CaseStudyDialog({ href, labelledBy, children }: { href: string; labelledBy: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const open = usePathname() === href;
  /** Set when the address closed the panel. The close event comes late: by then, forward may have opened it again. */
  const closedByAddress = useRef(false);

  useEffect(() => {
    const dialog = ref.current!;
    if (open && !dialog.open) {
      dialog.showModal();
      dialog.scrollTop = 0;
    } else if (!open && dialog.open) {
      closedByAddress.current = true;
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      // Esc, the button and the backdrop all end here. After the back button the address has already changed.
      onClose={() => {
        if (!closedByAddress.current && window.location.pathname === href) window.history.back();
        closedByAddress.current = false;
      }}
      // Only the backdrop: the padded box below covers the whole panel.
      onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-[800px] overflow-y-auto overscroll-contain border-0 border-l border-frame bg-dialog p-0 text-text-soft backdrop:bg-[#0009] motion-safe:open:animate-slide"
    >
      <div className="min-h-full p-[clamp(20px,4vw,56px)]">
        <form method="dialog" className="sticky top-4 z-10 float-right">
          <button aria-label="Close" className="grid size-12 cursor-pointer place-items-center rounded-full bg-white text-black hover:bg-orange">
            <svg viewBox="0 0 18 18" width="18" height="18" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
              <path d="M3 3l12 12M15 3L3 15" />
            </svg>
          </button>
        </form>
        {children}
      </div>
    </dialog>
  );
}
