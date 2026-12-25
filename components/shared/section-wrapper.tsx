import type { ReactNode } from "react";

interface SectionWrapperProps {
  children: ReactNode;
  id?: string;
  className?: string;
}

export default function SectionWrapper({ children, id, className = "" }: SectionWrapperProps) {
  return (
    <section id={id} className={className}>
      {children}
    </section>
  );
}

export function SectionItem({ children }: { children: ReactNode }) {
  return <div>{children}</div>;
}
