"use client";

import { useEffect, useRef, useState } from "react";

const COPIED_MS = 1800;

export default function CopyAddress({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "copied" | "refused">("idle");
  const timer = useRef<number>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      setState("refused");
      return;
    }
    setState("copied");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), COPIED_MS);
  }

  const message = { idle: "", copied: "Copied", refused: `Copying failed. The address is ${email}` }[state];

  // All the texts share one grid cell, so the row keeps its width when they swap.
  return (
    <span className="inline-grid min-h-11 items-center break-all">
      {state === "refused" ? (
        <>
          <span aria-hidden="true" className="invisible col-start-1 row-start-1">
            Copy {email}
          </span>
          <span ref={(el) => el?.focus()} tabIndex={-1} className="col-start-1 row-start-1 select-all">
            {email}
          </span>
        </>
      ) : (
        <button
          type="button"
          onClick={copy}
          aria-label={`Copy ${email}`}
          className="col-start-1 row-start-1 grid min-h-11 cursor-pointer items-center text-left underline decoration-orange underline-offset-4 transition-colors hover:text-orange"
        >
          <span aria-hidden="true" className={`col-start-1 row-start-1 ${state === "copied" ? "invisible" : ""}`}>
            Copy {email}
          </span>
          <span aria-hidden="true" className={`col-start-1 row-start-1 ${state === "copied" ? "" : "invisible"}`}>
            Copied
          </span>
        </button>
      )}
      <span role="status" className="sr-only">
        {message}
      </span>
    </span>
  );
}
