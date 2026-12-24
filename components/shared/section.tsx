import type { ReactNode } from "react";

export function Section({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section id={id} className="relative px-gutter py-section">
      <div className="mx-auto max-w-[1400px]">{children}</div>
    </section>
  );
}

export function SectionHeading({ children }: { children: ReactNode }) {
  return <h2 className="text-headline text-balance text-text">{children}</h2>;
}
