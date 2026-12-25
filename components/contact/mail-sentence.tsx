"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ButtonLink from "@/components/shared/button-link";
import { CONTACT_CHOICES, mailtoHref } from "@/lib/public/contact";

// app/globals.css sets `font: inherit` on select, so size and weight come from the paragraph.
// The line height needs `!` to beat it.
const SELECT =
  "min-h-11 leading-[1.1]! max-w-full cursor-pointer appearance-none rounded-none border-0 border-b-[3px] border-orange bg-transparent px-[0.1em] text-ellipsis tracking-[inherit] text-orange [field-sizing:content] hover:border-white hover:text-text";
const OPTION = "bg-page text-base font-normal text-text";

function Choice({ choice, onChange }: { choice: keyof typeof CONTACT_CHOICES; onChange: () => void }) {
  const { label, options } = CONTACT_CHOICES[choice];
  return (
    <select aria-label={label} className={SELECT} onChange={onChange}>
      {options.map((option) => (
        <option key={option} className={OPTION}>
          {option}
        </option>
      ))}
    </select>
  );
}

export default function MailSentence({ email }: { email: string }) {
  const sentence = useRef<HTMLParagraphElement>(null);
  // null until the selects have been read: the link then holds the address only.
  const [picked, setPicked] = useState<string[] | null>(null);

  // The page's own values, not a copy: a visitor can change one before scripts load, and browsers restore them.
  const read = useCallback(() => {
    setPicked(Array.from(sentence.current!.querySelectorAll("select"), (select) => select.value));
  }, []);

  useEffect(() => {
    read();
    // A browser may put earlier choices back after the first read.
    window.addEventListener("pageshow", read);
    return () => window.removeEventListener("pageshow", read);
  }, [read]);

  return (
    <>
      <p
        ref={sentence}
        className="mt-[clamp(28px,3.6vw,52px)] max-w-[22em] text-[clamp(27px,3.7vw,58px)] leading-[1.42] font-[560] tracking-[-0.025em] text-text"
      >
        Hi Talha, I need <Choice choice="what" onChange={read} /> for{" "}
        <span className="whitespace-nowrap">
          <Choice choice="who" onChange={read} />,
        </span>{" "}
        and I want to start{" "}
        <span className="whitespace-nowrap">
          <Choice choice="when" onChange={read} />.
        </span>
      </p>
      <div className="mt-8">
        <ButtonLink variant="solid" href={picked ? mailtoHref(email, picked) : `mailto:${email}`}>
          Open this as an email
        </ButtonLink>
      </div>
    </>
  );
}
