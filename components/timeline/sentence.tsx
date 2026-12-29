import type { TimelineEntry } from "@/lib/public/timeline-rule";

export function Sentence({ entry }: { entry: TimelineEntry }) {
  return (
    <>
      <b className="font-[620] text-text">{entry.title}</b>
      {entry.by ? `, ${entry.by}` : ""}.{entry.summary ? ` ${entry.summary}` : ""}
    </>
  );
}
