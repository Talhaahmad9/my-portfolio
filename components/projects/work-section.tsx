import { Section, SectionHeading } from "@/components/shared/section";
import { projectLink } from "@/lib/public/project-link";
import type { PublicProject } from "@/lib/public/projects";
import CaseStudy from "./case-study";
import CaseStudyDialog from "./case-study-dialog";
import WorkList from "./work-list";

export default function WorkSection({ projects }: { projects: PublicProject[] }) {
  return (
    <>
      <Section id="work">
        {/* Old address: the hero button saved in the database points here. */}
        <span id="projects" className="absolute top-0" />
        <SectionHeading>Things I’ve built</SectionHeading>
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
      {/* Outside the section, so a panel's headings are not the list's. */}
      {projects.map(({ id, title, caseStudyUrl, caseStudy, githubUrl }) => {
        if (!caseStudyUrl || !caseStudy) return null;
        const titleId = `case-${id}`;
        return (
          <CaseStudyDialog key={id} href={caseStudyUrl} labelledBy={titleId}>
            <CaseStudy as="h2" titleId={titleId} title={title} caseStudy={caseStudy} githubUrl={githubUrl} />
          </CaseStudyDialog>
        );
      })}
    </>
  );
}
