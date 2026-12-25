import { Section, SectionHeading } from "@/components/shared/section";
import { projectLink } from "@/lib/public/project-link";
import type { PublicProject } from "@/lib/public/projects";
import WorkList from "./work-list";

export default function WorkSection({ projects }: { projects: PublicProject[] }) {
  return (
    <Section id="work">
      {/* Old address: the hero button saved in the database points here. */}
      <span id="projects" className="absolute top-0" />
      <SectionHeading>Things I&apos;ve built</SectionHeading>
      {projects.length === 0 ? (
        <p className="mt-9 text-body text-text-soft">Projects are coming soon.</p>
      ) : (
        <WorkList
          projects={projects.map((project) => ({
            id: project.id,
            title: project.title,
            description: project.description,
            tools: project.technologies.slice(0, 3).join(", "),
            loopKey: project.loopKey,
            imageUrl: project.imageUrl ?? project.images[0],
            imageFit: project.imageFit,
            link: projectLink(project),
          }))}
        />
      )}
    </Section>
  );
}
