import { Patrick_Hand, Schibsted_Grotesk } from "next/font/google";
import SiteHeader from "@/components/navigation/site-header";

const schibsted = Schibsted_Grotesk({ variable: "--font-schibsted", subsets: ["latin"], display: "swap" });
// Not preloaded until something uses the hand font (step 9).
const patrick = Patrick_Hand({ variable: "--font-patrick", weight: "400", subsets: ["latin"], display: "swap", preload: false });

export default function PublicLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // relative z-10 keeps the content above the cursor smoke.
    <div className={`public-site ${schibsted.variable} ${patrick.variable} relative z-10 bg-page font-body text-white`}>
      <a
        href="#main"
        className="sr-only rounded-ring bg-orange font-bold text-on-orange focus:not-sr-only focus:fixed focus:top-3 focus:left-gutter focus:z-60 focus:px-4 focus:py-3 print:hidden"
      >
        Skip to content
      </a>
      <SiteHeader />
      <div id="main" tabIndex={-1}>
        {children}
      </div>
    </div>
  );
}
