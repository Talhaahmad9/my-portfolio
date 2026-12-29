import { Section } from "@/components/shared/section";
import type { Timeline as TimelineData } from "@/lib/public/timeline-rule";
import { Sentence } from "./sentence";
import Timeline from "./timeline";

export default function TimelineSection(data: TimelineData) {
  if (data.years.length === 0) return null;

  return (
    <Section id="experience">
      <Timeline {...data} />
      {/* Scripts off only. Elsewhere it is display: none, so screen readers never hear both. */}
      <ul data-timeline-list className="mt-8 hidden max-w-[62ch] text-lead text-text-soft [@media(scripting:none)]:block">
        {data.entries.map((entry) => (
          <li key={entry.id} className="border-t border-hairline py-3">
            {entry.dates && <span className="block text-body">{entry.dates}</span>}
            <Sentence entry={entry} />
          </li>
        ))}
      </ul>
    </Section>
  );
}
