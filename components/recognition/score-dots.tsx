"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { dotGrid } from "@/lib/public/recognition";

export function ScoreDots({
  value,
  max,
  scoreClass,
  children,
}: {
  value: number;
  max: number;
  scoreClass: string;
  children: ReactNode;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const score = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    import("./dots")
      .then(({ startDots }) => {
        if (!gone) stop = startDots(canvas.current!, score.current!, value, dotGrid(value, max));
      })
      // Without the code the server's final score stays, so there is nothing to recover.
      .catch((error: unknown) => console.warn("The score dots did not load.", error));
    return () => {
      gone = true;
      stop?.();
    };
  }, [value, max]);

  return (
    <>
      <div>
        <p className={scoreClass}>
          <span className="sr-only">
            {value.toLocaleString("en-US")} out of {max.toLocaleString("en-US")}
          </span>
          <span aria-hidden="true">
            {/* The hidden final value holds the width, so "/1000" stays put while the count runs. */}
            <span className="inline-grid justify-items-end">
              <span className="invisible [grid-area:1/1]">{value}</span>
              <span ref={score} data-score className="[grid-area:1/1]">
                {value}
              </span>
            </span>
            <span className="text-[0.42em] tracking-[-0.02em] text-text-muted">/{max}</span>
          </span>
        </p>
        {children}
      </div>
      <canvas ref={canvas} aria-hidden="true" className="hidden aspect-[8/5] h-auto w-full scripted:block" />
    </>
  );
}
