"use client";

import { EMAIL } from "@/lib/config";

// Replaces the root layout, so it has no fonts or stylesheet to lean on.
const BUTTON = { font: "inherit", padding: "12px 20px", border: "1px solid #fff", borderRadius: 6, color: "#fff", background: "none", cursor: "pointer" };

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: "96px 24px", background: "#0d1117", color: "#fff", fontFamily: "system-ui, sans-serif", lineHeight: 1.5 }}>
        <title>Something went wrong | Talha Ahmad</title>
        <main style={{ maxWidth: 640, margin: "0 auto", overflowWrap: "break-word" }}>
          <h1 style={{ margin: 0, fontSize: 32, fontWeight: 700, lineHeight: 1.2 }}>Something went wrong</h1>
          <p style={{ margin: "12px 0 24px" }}>Try again in a moment, or email me at {EMAIL}.</p>
          <p style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 24 }}>
            <button type="button" onClick={() => retry()} style={BUTTON}>
              Try again
            </button>
            {/* A full page load, which starts the app afresh. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" style={{ color: "#fff", textDecoration: "underline" }}>
              Go to the home page
            </a>
          </p>
        </main>
      </body>
    </html>
  );
}
