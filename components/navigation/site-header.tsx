import Image from "next/image";
import Link from "next/link";

const links = [
  { label: "Work", href: "/#work", onPhones: true },
  { label: "Experience", href: "/#experience", onPhones: false },
  { label: "About", href: "/#about", onPhones: false },
  { label: "Recognition", href: "/#recognition", onPhones: false },
  { label: "Contact", href: "/#contact", onPhones: true },
];

const linkClass = "min-w-11 rounded-ring py-3 text-center transition-colors hover:text-orange";

export default function SiteHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 flex h-18 items-center gap-[clamp(16px,2.4vw,34px)] border-b border-[#e5e5e514] bg-page/80 px-gutter text-[16px] font-medium text-text-soft backdrop-blur-[10px] print:hidden">
      <Link href="/" className={`${linkClass} mr-auto flex items-center gap-3 font-[650] whitespace-nowrap text-text`}>
        <Image
          src="/logo.png"
          alt=""
          width={38}
          height={38}
          priority
          className="size-9.5 rounded-lg border border-hairline bg-black/40 p-1"
        />
        Talha Ahmad
      </Link>
      <nav aria-label="Main" className="contents">
        {links.map(({ label, href, onPhones }) => (
          <Link key={href} href={href} className={`${linkClass} ${onPhones ? "" : "max-[821px]:hidden"}`}>
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
