"use client";

import { useEffect, useRef, useState } from "react";
import { whileVisible } from "./while-visible";

// Karachi whatever the location setting says: the setting is text, not a time zone.
const time = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Karachi", hour: "numeric", minute: "2-digit" });

/** The server sends the location; the browser swaps in the time, in room that is already kept. */
export default function KarachiClock({ location }: { location: string }) {
  const [now, setNow] = useState<string | null>(null);
  const ref = useRef<HTMLSpanElement>(null);
  const city = location.split(",")[0];
  const [hour, rest] = now?.split(":") ?? [];

  useEffect(() => {
    if (!ref.current) return;
    return whileVisible(ref.current, () => {
      const tick = () => setNow(time.format(new Date()));
      tick();
      const timer = window.setInterval(tick, 10_000);
      return () => window.clearInterval(timer);
    });
  }, []);

  return (
    <span ref={ref} className="grid tabular-nums">
      <span className="col-start-1 row-start-1">
        {now ? (
          <>
            {hour}
            {/* Tabular figures would give the colon a digit's width. */}
            <span className="normal-nums">:</span>
            {rest} in {city}
          </>
        ) : (
          location
        )}
      </span>
      {[`00:00 AM in ${city}`, `00:00 PM in ${city}`, location].map((widest) => (
        <span key={widest} aria-hidden="true" data-text={widest} className="invisible col-start-1 row-start-1 before:content-[attr(data-text)]" />
      ))}
    </span>
  );
}
