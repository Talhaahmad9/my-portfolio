"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/reduced-motion";

/** The cursor smoke. Its code is fetched only after the page has loaded, and never with reduced motion. */
export default function SplashCursor() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || prefersReducedMotion()) return;

    let stop: (() => void) | undefined;
    let left = false;
    const load = () => {
      import("./smoke/start-smoke")
        .then(({ startSmoke }) => {
          if (!left) stop = startSmoke(host);
        })
        // It is decoration: the page works without it.
        .catch((error: unknown) => console.warn("The cursor smoke did not start.", error));
    };

    if (document.readyState === "complete") load();
    else window.addEventListener("load", load, { once: true });

    return () => {
      left = true;
      window.removeEventListener("load", load);
      stop?.();
    };
  }, []);

  return <div ref={hostRef} aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-0 h-screen w-screen overflow-hidden" />;
}
