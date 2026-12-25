import Image from "next/image";
import Link from "next/link";
import ButtonLink from "@/components/shared/button-link";
import { GITHUB_URL, LINKEDIN_URL } from "@/lib/config";
import HeroName from "./hero-name";
import HeroTypewriter from "./hero-typewriter";
import KarachiClock from "./karachi-clock";

interface HeroSectionProps {
  greeting: string;
  name: string;
  roles: string[];
  tagline: string;
  avatarUrl: string;
  location: string;
  ctaPrimaryText: string;
  ctaPrimaryHref: string;
  ctaSecondaryText: string;
  ctaSecondaryHref: string;
}

const rowLink = "inline-flex min-h-11 items-center underline decoration-orange underline-offset-4 transition-colors hover:text-orange";

export default function HeroSection(props: HeroSectionProps) {
  return (
    <section
      id="hero"
      className="relative grid min-h-svh items-center overflow-clip px-gutter pt-24 pb-[70px] min-[1021px]:pb-[150px]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#e5e5e5_1px,transparent_1px),linear-gradient(to_bottom,#e5e5e5_1px,transparent_1px)] bg-size-[64px_64px] opacity-[0.035]"
      />

      <div className="relative mx-auto grid w-full max-w-[1400px] grid-cols-[minmax(0,1fr)] items-center gap-7 min-[1021px]:grid-cols-[minmax(0,1.18fr)_minmax(0,1fr)]">
        <div>
          <p className="text-shadow-over-smoke mb-2 font-hand text-[clamp(27px,2.5vw,38px)] leading-[1.1] text-orange">{props.greeting}</p>
          <HeroName name={props.name} />
          <HeroTypewriter roles={props.roles} />
          <p className="text-shadow-over-smoke mt-6 max-w-[36ch] text-[clamp(19px,1.5vw,22px)] leading-[1.55] text-text-soft">{props.tagline}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink variant="solid" href={props.ctaPrimaryHref}>
              {props.ctaPrimaryText}
            </ButtonLink>
            <ButtonLink href={props.ctaSecondaryHref}>{props.ctaSecondaryText}</ButtonLink>
          </div>

          <div className="text-shadow-over-smoke mt-4 flex flex-wrap items-center gap-x-6 text-body text-text">
            <KarachiClock location={props.location} />
            {/* One group, so on a narrow screen the three links move down together. */}
            <div className="flex gap-x-6">
              <a className={rowLink} href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
              <a className={rowLink} href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
              <Link className={rowLink} href="/cv">
                Resume
              </Link>
            </div>
          </div>
        </div>

        {/* The drawing takes this space in the next step. */}
        <Image
          src={props.avatarUrl}
          alt={`${props.name}, drawn smiling behind a laptop`}
          width={1024}
          height={1024}
          sizes="(min-width: 1021px) 420px, 280px"
          loading="eager"
          className="mx-auto h-auto w-full max-w-[280px] min-[1021px]:max-w-[420px]"
        />
      </div>
    </section>
  );
}
