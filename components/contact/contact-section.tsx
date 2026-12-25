import Link from "next/link";
import CopyAddress from "@/components/contact/copy-address";
import MailSentence from "@/components/contact/mail-sentence";
import { SectionHeading } from "@/components/shared/section";
import { GITHUB_URL, LINKEDIN_URL } from "@/lib/config";
import type { PublicSocial } from "@/lib/public/site-settings";

const LINK =
  "inline-flex min-h-11 items-center underline decoration-orange underline-offset-4 transition-colors hover:text-orange";

const FALLBACK = [
  { label: "GitHub", url: GITHUB_URL },
  { label: "LinkedIn", url: LINKEDIN_URL },
];

const resume = (
  <Link key="resume" href="/cv" className={`${LINK} text-base`}>
    Resume
  </Link>
);

export default function ContactSection({ email, socials }: { email: string; socials: PublicSocial[] }) {
  const links = socials.length ? socials.map((s) => ({ label: s.label || s.platform, url: s.url })) : FALLBACK;
  const github = links.findIndex((link) => /github/i.test(`${link.label} ${link.url}`));

  const row = links.map(({ label, url }) => (
    <a
      key={url}
      href={url}
      className={LINK}
      {...(url.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {label}
    </a>
  ));
  row.splice(github < 0 ? row.length : github + 1, 0, resume);

  return (
    <section id="contact" className="relative border-t border-hairline bg-black/45 px-gutter pt-section pb-[120px]">
      <div className="mx-auto max-w-[1400px]">
        <SectionHeading>Tell me what you need</SectionHeading>
        <MailSentence email={email} />
        <div className="mt-9 flex flex-wrap items-center gap-x-[30px] gap-y-1.5 text-[19px] text-text-soft">
          <span className="hidden scripted:inline-flex">
            <CopyAddress email={email} />
          </span>
          <a href={`mailto:${email}`} className={`${LINK} break-all scripted:hidden`}>
            {email}
          </a>
          {row}
        </div>
      </div>
    </section>
  );
}
