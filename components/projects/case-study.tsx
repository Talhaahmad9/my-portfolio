import type { ICaseStudy } from "@/lib/db/models/Project";

interface CaseStudyProps {
  title: string;
  caseStudy: ICaseStudy;
  githubUrl?: string;
}

/** The saved address can also be a PyPI one, which the "Code" row does not link. */
const isGitHub = (url: string) => URL.canParse(url) && /^(www\.)?github\.com$/.test(new URL(url).hostname);

/** The only place a case study is drawn: the page (h1) and the home page panel (h2). */
export default function CaseStudy({
  title,
  caseStudy: { lead, steps = [], sections = [], facts = [] },
  githubUrl,
  as: Title,
  titleId,
}: CaseStudyProps & { as: "h1" | "h2"; titleId?: string }) {
  const Heading = Title === "h1" ? "h2" : "h3";
  const code = githubUrl && isGitHub(githubUrl) ? githubUrl : undefined;
  const row = "grid grid-cols-[110px_minmax(0,1fr)] gap-4 border-t border-hairline py-3 max-[481px]:grid-cols-1 max-[481px]:gap-0";

  return (
    <article className="text-body break-words text-text-soft">
      <Title id={titleId} className="mr-16 mb-3.5 text-[clamp(36px,4.6vw,60px)] leading-[1.05] font-extrabold tracking-tight text-text">
        {title}
      </Title>
      <p className="max-w-[42ch] text-[22px] leading-[1.4] text-text">{lead}</p>
      {steps.length > 0 && (
        <ol className="mt-[34px] grid grid-cols-[repeat(auto-fit,minmax(min(130px,100%),1fr))] gap-y-[26px]">
          {steps.map((step, index) => (
            <li key={index} className="border-t-4 border-orange pt-3.5 pr-3.5 leading-tight font-[650] text-text">
              {step.title}
              <small className="mt-1 block text-[16px] leading-[1.4] font-normal text-text-soft">{step.text}</small>
            </li>
          ))}
        </ol>
      )}
      {sections.map((section, index) => (
        <section key={index}>
          <Heading className="mt-[42px] mb-2 text-[26px] leading-tight font-extrabold text-text">{section.heading}</Heading>
          <p className="max-w-[62ch] whitespace-pre-line">{section.text}</p>
        </section>
      ))}
      {(facts.length > 0 || code) && (
        <dl className="mt-[42px]">
          {facts.map((fact, index) => (
            <div key={index} className={row}>
              <dt className="font-[650] text-text">{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
          {code && (
            <div className={row}>
              <dt className="font-[650] text-text">Code</dt>
              <dd>
                <a href={code} target="_blank" rel="noopener noreferrer" className="text-orange underline underline-offset-4 hover:text-text">
                  See it on GitHub
                </a>
              </dd>
            </div>
          )}
        </dl>
      )}
    </article>
  );
}
