"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/reduced-motion";
import { whileVisible } from "./while-visible";

const REST_WEIGHT = 800;
const NEAR_WEIGHT = 420;
const REACH_IN_EM = 2.4;
const EASING = 0.16;
const LIFT_IN_EM = 0.09;

function paint(letter: HTMLElement, near: number): void {
  const resting = near < 0.004;
  letter.style.fontVariationSettings = resting ? "" : `"wght" ${Math.round(REST_WEIGHT - (REST_WEIGHT - NEAR_WEIGHT) * near)}`;
  letter.style.transform = resting ? "" : `translateY(${(-near * LIFT_IN_EM).toFixed(3)}em)`;
  letter.style.color = resting ? "" : `color-mix(in oklab, var(--color-text), var(--color-orange) ${Math.round(near * 100)}%)`;
}

/** Eases every letter toward the mouse. It only asks for frames while something is still changing. */
function follow(heading: HTMLElement, letters: HTMLElement[]): () => void {
  const near = letters.map(() => 0);
  let pointer: { x: number; y: number } | null = null;
  let frame = 0;

  function draw(): void {
    const reach = parseFloat(getComputedStyle(heading).fontSize) * REACH_IN_EM;
    // Every position is read before any style is written.
    const targets = letters.map((letter) => {
      if (!pointer) return 0;
      const box = letter.getBoundingClientRect();
      const distance = Math.hypot(pointer.x - box.left - box.width / 2, pointer.y - box.top - box.height / 2);
      return Math.max(0, 1 - distance / reach);
    });

    let moving = false;
    letters.forEach((letter, i) => {
      const step = (targets[i] - near[i]) * EASING;
      moving ||= Math.abs(step) > 0.0005;
      near[i] += step;
      paint(letter, near[i]);
    });
    frame = moving ? requestAnimationFrame(draw) : 0;
  }

  const wake = () => {
    frame ||= requestAnimationFrame(draw);
  };
  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    pointer = { x: event.clientX, y: event.clientY };
    wake();
  };

  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("scroll", wake, { passive: true });

  return () => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("scroll", wake);
    cancelAnimationFrame(frame);
    letters.forEach((letter) => paint(letter, 0));
  };
}

export default function HeroName({ name }: { name: string }) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const heading = headingRef.current;
    if (!heading || prefersReducedMotion()) return;
    const letters = Array.from(heading.querySelectorAll("span"));
    return whileVisible(heading, () => follow(heading, letters));
  }, [name]);

  return (
    // The label is the one name screen readers hear; the letters are hidden from them.
    <h1
      ref={headingRef}
      aria-label={name}
      className="whitespace-nowrap text-[clamp(44px,12vw,104px)] font-extrabold leading-[0.98] tracking-[-0.035em] text-text min-[1021px]:text-display"
    >
      {Array.from(`${name}.`, (letter, i) =>
        letter === " " ? (
          " "
        ) : (
          <span key={i} aria-hidden="true" className="inline-block">
            {letter}
          </span>
        ),
      )}
    </h1>
  );
}
