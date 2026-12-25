import { Section, SectionHeading } from "@/components/shared/section";
import type { PublicAward } from "@/lib/public/awards";
import { recognitionHeading, scoreCase } from "@/lib/public/recognition";
import { ScoreDots } from "./score-dots";

const monthAndYear = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const ROW = "mt-[clamp(48px,6vw,90px)] grid items-center gap-x-[clamp(28px,5vw,80px)] gap-y-6";
const SCORE = "text-[clamp(64px,8.6vw,136px)] leading-[0.9] font-extrabold tracking-[-0.045em] text-orange tabular-nums";

export default function RecognitionSection({ awards }: { awards: PublicAward[] }) {
  if (!awards.length) return null;
  const heading = recognitionHeading(awards.map((award) => award.storedPlacement));

  return (
    <Section id="recognition">
      <span id="wins" className="absolute top-0" />
      <SectionHeading>{heading.text}</SectionHeading>
      {awards.map((award) => {
        const score = scoreCase(award);
        const facts = [heading.counted ? "" : award.storedPlacement, award.eventLabel, monthAndYear.format(new Date(award.date))];
        const story = (
          <>
            <h3 className="mt-4 text-[clamp(26px,2.4vw,36px)] leading-[1.08] font-extrabold tracking-[-0.025em] text-balance text-text">
              {award.title}
            </h3>
            <p className="mt-2.5 max-w-[40ch] text-body text-text-soft">
              {facts.filter(Boolean).join(", ")}.{award.description ? ` ${award.description}` : ""}
            </p>
          </>
        );

        return score.kind === "dots" ? (
          <article key={award.id} className={`${ROW} min-[821px]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]`}>
            <ScoreDots value={score.value} max={score.max} scoreClass={SCORE}>
              {story}
            </ScoreDots>
          </article>
        ) : (
          <article key={award.id} className={ROW}>
            <div>
              {score.kind === "text" && <p className={`${SCORE} break-words`}>{score.text}</p>}
              {story}
            </div>
          </article>
        );
      })}
    </Section>
  );
}
