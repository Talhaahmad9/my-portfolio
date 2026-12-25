"use client";

import { useRef, useState, type FocusEvent, type PointerEvent } from "react";
import { projectSentence, toolSentence, type Tool, type ToolProject } from "@/lib/public/tool-links";

type Picked = { kind: "tool" | "project"; name: string; touch: boolean };

const BUTTON =
  "cursor-pointer text-left [transition:color_.16s,opacity_.16s,padding_.25s] motion-reduce:transition-none";

const hint = (
  <>
    <span className="pointer-coarse:hidden">Point at</span>
    <span className="hidden pointer-coarse:inline">Tap</span> a tool to see where I used it. Or a project, to see its tools.
  </>
);

export default function ToolsAndProjects({ tools, projects }: { tools: Tool[]; projects: ToolProject[] }) {
  const [picked, setPicked] = useState<Picked | null>(null);
  /** True from a finger or pen press until its click, so the focus it causes counts as touch. */
  const touching = useRef(false);

  const tool = picked?.kind === "tool" ? tools.find((item) => item.name === picked.name) : undefined;
  const project = picked?.kind === "project" ? projects.find((item) => item.title === picked.name) : undefined;
  const litTools = tool ? [tool.name] : (project?.tools ?? []);
  const litProjects = project ? [project.title] : (tool?.projects ?? []);
  const sentence = tool ? toolSentence(tool) : project ? projectSentence(project) : null;

  const tone = (lit: boolean) => (lit ? "text-orange" : picked ? "text-text opacity-50" : "text-text");

  const handlers = (kind: Picked["kind"], name: string) => {
    const pick = () => setPicked({ kind, name, touch: touching.current });
    return {
      type: "button" as const,
      "aria-pressed": picked?.kind === kind && picked.name === name,
      onPointerEnter: (event: PointerEvent) => {
        if (event.pointerType === "mouse") pick();
      },
      onPointerDown: (event: PointerEvent) => {
        touching.current = event.pointerType !== "mouse";
      },
      onPointerCancel: () => {
        touching.current = false;
      },
      onFocus: pick,
      onClick: () => {
        pick();
        touching.current = false;
      },
    };
  };

  const clearOnLeave = (event: PointerEvent) => {
    if (event.pointerType === "mouse") setPicked(null);
  };

  /** A pick made by touch stays until another one is tapped. */
  const clearOnBlur = (event: FocusEvent) => {
    if (event.currentTarget.contains(event.relatedTarget)) return;
    setPicked((current) => (current?.touch ? current : null));
  };

  return (
    <div className="[p+&]:mt-[clamp(56px,7vw,110px)]">
      <h3 className="text-[28px] font-extrabold tracking-[-0.025em] text-text">What I build with</h3>

      {/* Every sentence sits in the same cell, unseen, so the longest one sets the height. */}
      <div className="mt-2.5 grid font-hand text-hand text-orange [@media(scripting:none)]:hidden">
        <p aria-live="polite" aria-atomic="true" className="col-start-1 row-start-1">
          {sentence ?? hint}
        </p>
        {[hint, ...tools.map(toolSentence), ...projects.map(projectSentence)].map((text, index) => (
          <p key={index} aria-hidden="true" className="invisible col-start-1 row-start-1">
            {text}
          </p>
        ))}
      </div>

      <div
        onBlur={clearOnBlur}
        className="mt-8 grid items-start gap-x-[clamp(32px,6vw,100px)] gap-y-8 min-[821px]:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]"
      >
        {/* Size and weight sit on the lists: the buttons inherit them. */}
        <ul
          data-tools
          onPointerLeave={clearOnLeave}
          className="flex flex-wrap gap-x-[clamp(16px,1.9vw,30px)] gap-y-0.5 text-[clamp(25px,2.7vw,42px)] leading-[1.36] font-semibold tracking-[-0.025em]"
        >
          {tools.map(({ name }) => (
            <li key={name}>
              <button
                {...handlers("tool", name)}
                data-lit={litTools.includes(name) || undefined}
                className={`${BUTTON} min-h-11 ${tone(litTools.includes(name))}`}
              >
                {name}
              </button>
            </li>
          ))}
        </ul>

        <ul data-projects onPointerLeave={clearOnLeave} className="text-[20px] font-[560]">
          {projects.map(({ title, tools: used }) => (
            <li key={title} className="flex flex-wrap items-baseline gap-x-3 border-t border-hairline">
              <button
                {...handlers("project", title)}
                data-lit={litProjects.includes(title) || undefined}
                className={`${BUTTON} min-h-11 py-[11px] scripted:grow ${tone(litProjects.includes(title))} ${
                  litProjects.includes(title) ? "pl-3.5" : ""
                }`}
              >
                {title}
              </button>
              <span className="text-body font-normal text-text-soft scripted:hidden">{used.join(", ")}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
