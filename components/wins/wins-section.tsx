import SectionWrapper, { SectionItem } from "@/components/shared/section-wrapper";
import WinsGrid from "./wins-grid";
import { WinOrAwardItem } from "./win-card";
import { typography } from "@/lib/typography";

interface WinsSectionProps {
  wins: WinOrAwardItem[];
}

export default function WinsSection({ wins }: WinsSectionProps) {
  return (
    <SectionWrapper id="recognition" className="relative bg-black/40 py-24 px-4 sm:px-6 lg:px-8 border-y border-platinum/10">
      <span id="wins" className="absolute top-0" />
      <div className="mx-auto max-w-6xl">
        {/* Heading */}
        <SectionItem>
          <h2 className={typography.sectionTitle}>
            Achievements & Recognition
          </h2>
          <p className={`mt-3 max-w-2xl ${typography.sectionDescription}`}>
            Competitive hackathon victories, industry awards, and verified technical milestones.
          </p>
        </SectionItem>

        <WinsGrid wins={wins} />
      </div>
    </SectionWrapper>
  );
}
