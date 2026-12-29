"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { whileVisible } from "@/components/hero/while-visible";
import type { LoopKey } from "@/lib/cms/loop-keys";
import type { ProjectLink } from "@/lib/public/project-link";
import { prefersReducedMotion } from "@/lib/reduced-motion";
import { LOOPS } from "./loops";

export interface WorkProject {
  id: string;
  title: string;
  description: string;
  tools: string;
  loopKey?: LoopKey;
  imageUrl?: string;
  imageFit?: "cover" | "contain";
  link?: ProjectLink;
}

/** Below this the columns stack. The `columns` variant in globals.css starts 1px above it. */
const STACKED = "(max-width: 820px)";
/** Shows the case study panel: the dialog for this address opens itself. */
const openPanel = (href: string) => {
  window.history.pushState(null, "", href);
  // Only for this address: a refresh opens the full page, which must start at its top, not where the home page was.
  window.history.scrollRestoration = "manual";
};
/** A plain click opens the panel. With a modifier key the browser opens the page. */
const onCaseStudyClick = (event: MouseEvent<HTMLAnchorElement>) => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  // Safari does not focus a clicked link, and closing the panel returns the focus.
  event.currentTarget.focus({ preventScroll: true });
  openPanel(event.currentTarget.pathname);
};
/** How long the old drawing stays under the new one while it wipes in. */
const WIPE_MS = 560;

const LINK =
  "mt-3.5 inline-block min-h-11 py-[9px] font-[650] text-orange underline underline-offset-4 hover:text-text";

export default function WorkList({ projects }: { projects: WorkProject[] }) {
  const [picked, setPicked] = useState(0);
  const [near, setNear] = useState(false);
  const [failed, setFailed] = useState<LoopKey[]>([]);
  const list = useRef<HTMLDivElement>(null);
  const frames = useRef<(HTMLDivElement | null)[]>([]);
  const loopKey = projects[picked]?.loopKey;
  const [player, setPlayer] = useState<{ box: Element; timeline: { play(): unknown; pause(): unknown } }>();
  const reading = usePathname().startsWith("/projects/");
  /** Set while a finger or pen press is on a name: what was picked before focus picked it. */
  const touchPress = useRef<{ picked: number } | null>(null);

  // Nothing is fetched until the page has loaded and the list is close.
  useEffect(() => {
    let observer: IntersectionObserver | undefined;
    const watch = () => {
      observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          observer?.disconnect();
          setNear(true);
        },
        { rootMargin: "200px 0px" },
      );
      if (list.current) observer.observe(list.current);
    };
    if (document.readyState === "complete") watch();
    else window.addEventListener("load", watch, { once: true });
    return () => {
      window.removeEventListener("load", watch);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    const box = frames.current[picked];
    const load = loopKey && LOOPS[loopKey];
    if (!near || !box || !load) return;

    let stop: (() => void) | undefined;
    let left = false;
    Promise.all([import("./loops/shared"), load()])
      .then(([{ createLoop }, { default: scene }]) => {
        if (left) return;
        const { svg, timeline } = createLoop(scene, box);
        if (prefersReducedMotion()) timeline.time(scene.still, false);
        else setPlayer({ box, timeline });
        stop = () => {
          setPlayer(undefined);
          timeline.kill();
          svg.setAttribute("aria-hidden", "true");
          setTimeout(() => svg.remove(), WIPE_MS);
        };
      })
      .catch((error: unknown) => {
        console.warn("The project loop did not start.", error);
        setFailed((keys) => [...keys, loopKey]);
      });

    return () => {
      left = true;
      stop?.();
    };
  }, [near, picked, loopKey]);

  // The loop runs while it is on screen and no case study panel covers it.
  useEffect(() => {
    if (!player || reading) return;
    return whileVisible(player.box, () => {
      player.timeline.play();
      return () => player.timeline.pause();
    });
  }, [player, reading]);

  const pickByPointer = (index: number) => {
    if (!window.matchMedia(STACKED).matches) setPicked(index);
  };

  /** Stacked, the details above may close: keep the tapped name where it was on the screen. */
  const pickByClick = (index: number, button: HTMLButtonElement) => {
    const press = touchPress.current;
    touchPress.current = null;
    // Side by side, clicking the picked name opens its panel. A first tap only picks.
    const href = projects[index].link?.href;
    if ((press ? press.picked : picked) === index && href?.startsWith("/") && !window.matchMedia(STACKED).matches) {
      button.focus({ preventScroll: true });
      openPanel(href);
      return;
    }
    const before = button.getBoundingClientRect().top;
    flushSync(() => setPicked(index));
    if (window.matchMedia(STACKED).matches) {
      window.scrollBy({ top: button.getBoundingClientRect().top - before, behavior: "instant" });
    }
  };

  return (
    <div
      ref={list}
      style={{ "--names": projects.length } as CSSProperties}
      className="mt-[clamp(36px,4.6vw,68px)] [overflow-anchor:none] columns:grid columns:grid-cols-2 columns:grid-rows-[repeat(var(--names),auto)_1fr] columns:gap-x-[clamp(28px,5vw,88px)]"
    >
      {projects.map((project, index) => {
        const on = index === picked;
        const hasLoop = Boolean(project.loopKey && LOOPS[project.loopKey]);
        const showsPicture = !hasLoop || failed.includes(project.loopKey!);
        const panelId = `work-${project.id}`;

        return (
          <div key={project.id} className="border-t border-hairline last:border-b columns:contents">
            <h3
              className="text-title columns:col-start-1 columns:border-t columns:border-hairline columns:[&:nth-last-child(2)]:border-b"
              style={{ gridRowStart: index + 1 }}
            >
              <button
                type="button"
                aria-expanded={on}
                aria-controls={panelId}
                onPointerEnter={(event) => event.pointerType === "mouse" && pickByPointer(index)}
                onPointerDown={(event) => {
                  touchPress.current = event.pointerType === "mouse" ? null : { picked };
                }}
                onPointerCancel={() => (touchPress.current = null)}
                onFocus={() => pickByPointer(index)}
                onClick={(event) => pickByClick(index, event.currentTarget)}
                className={`block w-full cursor-pointer bg-no-repeat py-[clamp(14px,1.5vw,22px)] text-left [transition:color_.18s,padding_.35s_cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none ${
                  on
                    ? "text-text scripted:bg-[linear-gradient(var(--color-orange),var(--color-orange))] scripted:bg-[position:0_50%] scripted:bg-[length:6px_58%] scripted:pl-[22px]"
                    : "text-text scripted:text-text-muted scripted:hover:text-text"
                }`}
              >
                {project.title}
              </button>
            </h3>

            <div
              id={panelId}
              data-panel
              className={`pt-1.5 pb-[26px] columns:sticky columns:top-[104px] columns:col-start-2 columns:row-span-full columns:row-start-1 columns:self-start columns:p-0 ${
                on ? "columns:z-10" : "scripted:max-[821px]:hidden"
              }`}
            >
              {(hasLoop || project.imageUrl) && (
                // Not picked, it stays under the new drawing while that wipes in.
                <div
                  className={`relative aspect-[4/3] overflow-hidden rounded-card border border-frame ${
                    project.imageUrl ? "" : "[@media(scripting:none)]:hidden"
                  } ${on ? "" : "columns:invisible columns:[transition:visibility_0s_.55s] motion-reduce:transition-none"}`}
                >
                  <div
                    ref={(element) => {
                      frames.current[index] = element;
                    }}
                    data-frame
                    className={`absolute inset-0 bg-canvas ${on ? "scripted:motion-safe:animate-wipe" : ""}`}
                  >
                    {project.imageUrl && (
                      <Image
                        src={project.imageUrl}
                        alt={`Picture of ${project.title}`}
                        fill
                        sizes="(max-width: 820px) 100vw, 50vw"
                        className={`${project.imageFit === "cover" ? "object-cover" : "object-contain"} ${
                          showsPicture ? "" : "scripted:hidden"
                        }`}
                      />
                    )}
                  </div>
                </div>
              )}
              <div className={on ? "" : "columns:invisible"}>
                <p className="mt-5 max-w-[40ch] text-lead text-text">{project.description}</p>
                {project.tools && <p className="mt-1 text-body text-text-soft">{project.tools}</p>}
                {project.link &&
                  (project.link.href.startsWith("/") ? (
                    <Link href={project.link.href} onClick={onCaseStudyClick} className={LINK}>
                      {project.link.label}
                    </Link>
                  ) : (
                    <a href={project.link.href} target="_blank" rel="noopener noreferrer" className={LINK}>
                      {project.link.label}
                    </a>
                  ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
