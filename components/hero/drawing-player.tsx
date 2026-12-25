"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/reduced-motion";
import { whileVisible } from "./while-visible";

/**
 * Plays the hero drawing. The animation is fetched only after the page has loaded, and never with reduced motion.
 * Until it starts, CSS hides the story parts (`waiting`); if it cannot load, the still picture shows.
 */
export default function DrawingPlayer({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"waiting" | "playing" | "still">("waiting");
  const [laugh, setLaugh] = useState<(() => void) | null>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;

    let stop: (() => void) | undefined;
    let left = false;
    const load = () => {
      import("./drawing-animation")
        .then(({ createDrawing }) => {
          if (left) return;
          const drawing = createDrawing(root);
          const unwatch = whileVisible(root, () => {
            drawing.play();
            return drawing.pause;
          });
          stop = () => {
            unwatch();
            drawing.revert();
          };
          setState("playing");
          setLaugh(() => drawing.laugh);
        })
        .catch((error: unknown) => {
          console.warn("The hero drawing did not start.", error);
          setState("still");
        });
    };

    if (document.readyState === "complete") load();
    else window.addEventListener("load", load, { once: true });

    return () => {
      left = true;
      window.removeEventListener("load", load);
      stop?.();
    };
  }, []);

  return (
    <div
      ref={ref}
      data-drawing={state}
      className="relative mx-auto w-full max-w-[640px] min-[1021px]:mr-[-10px] min-[1021px]:max-w-[max(420px,calc((100svh-246px)*1.19))]"
    >
      {children}
      {laugh && (
        // Over the head, in the drawing's own proportions.
        <button
          type="button"
          aria-label="Make Talha laugh"
          onClick={laugh}
          className="absolute top-[36%] left-[36%] h-[37%] w-[28%] cursor-pointer rounded-full"
        />
      )}
    </div>
  );
}
