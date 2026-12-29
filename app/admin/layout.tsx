import type { Metadata } from "next";
import { Instrument_Sans, Space_Grotesk } from "next/font/google";

export const metadata: Metadata = { robots: { index: false, follow: false } };

const bodyFont = Instrument_Sans({ variable: "--font-body", subsets: ["latin"], display: "swap" });
const headingFont = Space_Grotesk({ variable: "--font-heading", subsets: ["latin"], display: "swap" });

export default function AdminRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <div className={`${bodyFont.variable} ${headingFont.variable} font-body`}>{children}</div>;
}
