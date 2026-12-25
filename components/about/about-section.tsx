import ToolsAndProjects from "@/components/about/tools-and-projects";
import { Section } from "@/components/shared/section";
import { linkToolsAndProjects, splitAccent } from "@/lib/public/tool-links";

interface AboutSectionProps {
  bioParagraphs: string[];
  /** Published skill names, in their admin order. */
  skillNames: string[];
  projects: { title: string; technologies: string[] }[];
}

export default function AboutSection({ bioParagraphs, skillNames, projects }: AboutSectionProps) {
  const linked = linkToolsAndProjects(skillNames, projects);
  if (bioParagraphs.length === 0 && linked.tools.length === 0) return null;

  return (
    <Section id="about">
      <h2 className="sr-only">About</h2>
      {bioParagraphs.map((paragraph, index) => (
        <p key={index} className="max-w-[27ch] text-statement text-pretty text-text [p+&]:mt-[0.6em]">
          {splitAccent(paragraph).map((part, partIndex) =>
            part.accent ? (
              <em key={partIndex} className="text-orange not-italic">
                {part.text}
              </em>
            ) : (
              part.text
            ),
          )}
        </p>
      ))}
      {linked.tools.length > 0 && <ToolsAndProjects tools={linked.tools} projects={linked.projects} />}
    </Section>
  );
}
