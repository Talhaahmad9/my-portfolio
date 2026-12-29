"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { SectionHeading } from "@/components/shared/section";
import { entriesInMonth, entriesInYear, type Timeline as TimelineData, type TimelineEntry } from "@/lib/public/timeline-rule";
import { prefersReducedMotion } from "@/lib/reduced-motion";
import { Sentence } from "./sentence";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const SWEEP_MS = 2400;
/** Where the playhead stands before anyone moves it: the middle of December, in months. */
const RESTING = 11.5;
const leftOf = (position: number) => `calc(${(position / 12) * 100}% - 1px)`;

export default function Timeline({ entries, years, year: opening }: TimelineData) {
  const [year, setYear] = useState(opening);
  const [month, setMonth] = useState(11);
  /** Set once the person moves the playhead. Until then nothing is announced. */
  const [moved, setMoved] = useState(false);
  const rail = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const stopped = useRef(false);

  // Moves the playhead directly, so React renders only when the month changes.
  const place = (position: number) => {
    const at = Math.min(Math.max(position, 0), 11.999);
    if (head.current) head.current.style.left = leftOf(at);
    setMonth(Math.floor(at));
  };

  const stop = () => {
    stopped.current = true;
    cancelAnimationFrame(frame.current);
  };

  useEffect(() => {
    if (prefersReducedMotion() || !rail.current) return;
    const observer = new IntersectionObserver(
      (seen) => {
        if (!seen.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        if (stopped.current) return;
        let began = 0;
        const run = (now: number) => {
          began ||= now;
          const done = Math.min((now - began) / SWEEP_MS, 1);
          place(0.2 + (1 - (1 - done) ** 2) * (RESTING - 0.2));
          if (done < 1) frame.current = requestAnimationFrame(run);
        };
        frame.current = requestAnimationFrame(run);
      },
      { threshold: 0.35 },
    );
    observer.observe(rail.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, []);

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    setMoved(true);
    place(((event.clientX - box.left) / box.width) * 12);
  };

  const lanes = entriesInYear(entries, year);
  const first = year * 12;

  return (
    <>
      <SectionHeading>My {year}, month by month</SectionHeading>
      <div onPointerDown={stop} onPointerMove={stop} onKeyDown={stop} className="[@media(scripting:none)]:hidden">
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <p className="font-hand text-hand text-orange">Drag across the year</p>
          {years.length > 1 && (
            <div role="group" aria-label="Year" className="flex flex-wrap gap-2 text-body font-[650]">
              {years.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={option === year}
                  onClick={() => setYear(option)}
                  className="min-h-11 rounded-button border-2 border-outline px-4 text-text hover:border-orange aria-pressed:border-orange aria-pressed:text-orange"
                >
                  {option}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-[clamp(30px,3.4vw,48px)] grid grid-cols-[minmax(0,1fr)] gap-3.5 min-[821px]:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] min-[821px]:gap-x-[clamp(32px,5vw,80px)]">
          <div
            ref={rail}
            data-rail
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              follow(event);
            }}
            onPointerMove={(event) => {
              if (event.pointerType === "mouse" || event.buttons) follow(event);
            }}
            className="relative cursor-ew-resize touch-pan-y self-start rounded-ring select-none has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-10 has-[input:focus-visible]:outline-orange"
          >
            <div aria-hidden="true" className="grid grid-cols-12 text-base text-text-soft max-[820px]:text-sm">
              {MONTHS.map((name, i) => (
                <span key={name} className={`pb-3 min-[821px]:pl-0.5 ${i === month ? "font-[650] text-orange" : ""}`}>
                  {name[0]}
                  <span className="max-[820px]:hidden">{name.slice(1, 3)}</span>
                </span>
              ))}
            </div>
            <div aria-hidden="true">
              {lanes.map((entry) => (
                <Lane key={entry.id} entry={entry} first={first} lit={entriesInMonth([entry], first + month).length > 0} />
              ))}
            </div>
            <div ref={head} data-playhead className="pointer-events-none absolute top-[26px] bottom-0 w-0.5 bg-orange" style={{ left: leftOf(RESTING) }}>
              <span className="absolute -top-1.5 -left-[13px] size-7 rounded-full border-4 border-page bg-orange ring-2 ring-orange" />
            </div>
            <input
              type="range"
              min={0}
              max={11}
              step={1}
              value={month}
              aria-label="Month"
              aria-valuetext={`${MONTHS[month]} ${year}`}
              onFocus={() => {
                // Makes the detail a live region before the first arrow press.
                stop();
                setMoved(true);
              }}
              onChange={(event) => place(Number(event.target.value) + 0.5)}
              className="pointer-events-none absolute inset-0 m-0 size-full opacity-0"
            />
          </div>

          {/* All twelve months share one cell, the other eleven unseen, so the height never changes. */}
          <div className="grid self-start *:[grid-area:1/1] max-[820px]:order-first">
            {MONTHS.map((name, i) => (
              <div key={name} aria-hidden="true" className="invisible">
                <Detail entries={entries} month={first + i} />
              </div>
            ))}
            <div data-detail aria-live={moved ? "polite" : "off"} aria-atomic="true">
              <Detail entries={entries} month={first + month} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function Lane({ entry, first, lit }: { entry: TimelineEntry; first: number; lit: boolean }) {
  // A bar that runs past the year is cut at its edge.
  const from = Math.max(entry.start - first, 0);
  const to = Math.min((entry.end ?? first + 11) - first + 1, 12);
  const left = (from / 12) * 100;

  return (
    <div data-lane className="relative h-[60px] border-t border-hairline">
      <div className="flex pt-2">
        {/* Gives way first, so a label near the right edge moves left until it fits. */}
        <span className="min-w-0" style={{ flex: `0 1 ${left}%` }} />
        <b className={`max-w-full shrink-0 truncate text-[17px] font-[620] text-text max-[820px]:text-base ${lit ? "" : "opacity-70"}`}>
          {entry.label}
        </b>
      </div>
      <i
        className={`absolute rounded-full ${lit ? "bg-orange" : "bg-track"} ${entry.dot ? "bottom-1.5 size-4" : "bottom-[9px] h-2.5"}`}
        style={
          entry.dot
            ? { left: `calc(${left + 100 / 24}% - 8px)` }
            : { left: `${left}%`, width: `${((to - from) / 12) * 100}%` }
        }
      />
    </div>
  );
}

function Detail({ entries, month }: { entries: TimelineEntry[]; month: number }) {
  return (
    <>
      <h3 className="text-[clamp(28px,2.7vw,40px)] leading-[1.05] font-extrabold text-text">
        {MONTHS[month % 12]} {Math.floor(month / 12)}
      </h3>
      <ul className="mt-4 text-lead text-text-soft">
        {entriesInMonth(entries, month).map((entry) => (
          <li key={entry.id} className="pb-3">
            <Sentence entry={entry} />
          </li>
        ))}
      </ul>
    </>
  );
}
