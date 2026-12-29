"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/reduced-motion";
import { whileVisible } from "./while-visible";

const TYPE_MS = 60;
const DELETE_MS = 35;
const HOLD_MS = 2000;
const PAUSE_MS = 400;

const caret = <i className="ml-[0.06em] inline-block h-[0.82em] w-[0.07em] bg-orange align-[-0.06em] motion-safe:animate-caret" />;

export default function HeroTypewriter({ roles }: { roles: string[] }) {
  // Starts full, so the server sends the first role.
  const [text, setText] = useState(roles[0]);
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!ref.current || prefersReducedMotion()) return;

    let role = 0;
    let length = roles[0].length;
    let deleting = true;
    let wait = HOLD_MS;
    let timer = 0;

    function tick(): void {
      length += deleting ? -1 : 1;
      setText(roles[role].slice(0, length));

      wait = deleting ? DELETE_MS : TYPE_MS;
      if (deleting && length === 0) {
        deleting = false;
        role = (role + 1) % roles.length;
        wait = PAUSE_MS;
      } else if (!deleting && length === roles[role].length) {
        deleting = true;
        wait = HOLD_MS;
      }
      timer = window.setTimeout(tick, wait);
    }

    // Off screen or in a hidden tab it stops where it is, and carries on from there.
    return whileVisible(ref.current, () => {
      timer = window.setTimeout(tick, wait);
      return () => window.clearTimeout(timer);
    });
  }, [roles]);

  return (
    <p ref={ref} className="text-shadow-over-smoke mt-2.5 grid text-[clamp(31px,7.6vw,68px)] font-extrabold leading-[1.12] tracking-[-0.025em] text-text-role min-[1021px]:text-[clamp(32px,4.25vw,66px)]">
      <span aria-hidden="true" className="col-start-1 row-start-1">
        {text}
        {caret}
      </span>
      {/* Every role, unseen, in the same cell: the tallest one sets the height, so nothing below moves. */}
      {roles.map((role) => (
        <span key={role} aria-hidden="true" data-text={role} className="invisible col-start-1 row-start-1 before:content-[attr(data-text)]">
          {caret}
        </span>
      ))}
      <span className="sr-only">{roles[0]}</span>
    </p>
  );
}
