import Link from "next/link";

export default function BackLink({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} className="mb-6 inline-block min-h-11 py-[9px] font-[650] text-orange underline underline-offset-4 hover:text-text print:hidden">
      ← {children}
    </Link>
  );
}
