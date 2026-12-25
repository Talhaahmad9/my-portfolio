"use client";

import { useState, useTransition } from "react";
import { Info } from "lucide-react";
import {
  updateSiteIdentity,
  updateSiteHero,
  updateSiteAbout,
  updateSiteContact,
  updateSiteSocials,
  updateSiteNavigation,
  updateSiteFooter,
  updateSiteSeo,
  updateSiteTimeline,
} from "@/actions/site-settings";
import type { PlainSiteSettings } from "@/lib/admin/queries/site-settings";

export function SiteSettingsNotice() {
  return (
    <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 flex items-start gap-3">
      <Info className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
      <div>
        <h3 className="text-sm font-semibold text-blue-200">Canonical Site Settings Active</h3>
        <p className="mt-1 text-xs text-blue-200/70">
          This data powers the identity, global brand copy, and SEO of the portfolio.
        </p>
      </div>
    </div>
  );
}

type Result = { success: boolean; error?: string };

interface Field {
  name: string;
  label: string;
  value: string | boolean;
  kind?: "text" | "textarea" | "checkbox";
  rows?: number;
  hint?: string;
}

interface SectionFormProps {
  title: string;
  fields: Field[];
  onSave: (formData: FormData) => Promise<Result>;
}

const INPUT_CLASS =
  "mt-1 w-full rounded-md border border-zinc-700 bg-black px-3 py-2 text-sm text-white focus:border-orangeWeb focus:outline-none";

function SectionForm({ title, fields, onSave }: SectionFormProps) {
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      try {
        const res = await onSave(formData);
        setStatus(res.success ? { ok: true, message: "Saved." } : { ok: false, message: res.error ?? "Save failed." });
      } catch {
        setStatus({ ok: false, message: "Save failed. Check your session and try again." });
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 space-y-4">
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      {fields.map((f) =>
        f.kind === "checkbox" ? (
          <label key={f.name} className="flex items-center gap-2 text-sm text-zinc-300">
            <input type="checkbox" name={f.name} value="true" defaultChecked={Boolean(f.value)} />
            {f.label}
          </label>
        ) : (
          <label key={f.name} className="block text-xs font-medium text-zinc-400">
            {f.label}
            {f.kind === "textarea" ? (
              <textarea name={f.name} defaultValue={String(f.value)} rows={f.rows ?? 4} className={INPUT_CLASS} />
            ) : (
              <input name={f.name} defaultValue={String(f.value)} className={INPUT_CLASS} />
            )}
            {f.hint && <span className="mt-1 block text-zinc-500">{f.hint}</span>}
          </label>
        )
      )}
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="px-4 py-2 bg-orangeWeb text-black rounded text-xs font-semibold disabled:opacity-50"
        >
          {isPending ? "Saving..." : "Save"}
        </button>
        {status && (
          <span role="status" className={status.ok ? "text-xs text-emerald-400" : "text-xs text-red-400"}>
            {status.message}
          </span>
        )}
      </div>
    </form>
  );
}

interface FormProps {
  initialSettings: PlainSiteSettings;
}

const text = (name: string, label: string, value: string | undefined): Field => ({ name, label, value: value ?? "" });

export function IdentitySettingsForm({ initialSettings: s }: FormProps) {
  return (
    <SectionForm
      title="Identity"
      onSave={updateSiteIdentity}
      fields={[
        text("fullName", "Full name", s.identity.fullName),
        text("headline", "Headline", s.identity.headline),
        text("location", "Location", s.identity.location),
        text("avatarUrl", "Avatar URL", s.identity.avatarUrl),
        text("statusBadgeText", "Status badge text", s.identity.statusBadgeText),
      ]}
    />
  );
}

export function HeroSettingsForm({ initialSettings: s }: FormProps) {
  return (
    <SectionForm
      title="Hero"
      onSave={updateSiteHero}
      fields={[
        text("greeting", "Greeting", s.hero.greeting),
        text("title", "Title", s.hero.title),
        { name: "subtitle", label: "Subtitle", value: s.hero.subtitle, kind: "textarea", rows: 3 },
        text("ctaPrimaryText", "Primary CTA text", s.hero.ctaPrimaryText),
        text("ctaPrimaryHref", "Primary CTA link", s.hero.ctaPrimaryHref),
        text("ctaSecondaryText", "Secondary CTA text", s.hero.ctaSecondaryText),
        text("ctaSecondaryHref", "Secondary CTA link", s.hero.ctaSecondaryHref),
        {
          name: "typewriterStrings",
          label: "Typewriter lines",
          value: s.hero.typewriterStrings.join("\n"),
          kind: "textarea",
          rows: 5,
          hint: "One line per entry, shown in order. Leave empty to use the defaults.",
        },
      ]}
    />
  );
}

export function AboutSettingsForm({ initialSettings: s }: FormProps) {
  return (
    <SectionForm
      title="About"
      onSave={updateSiteAbout}
      fields={[
        {
          name: "bioParagraphs",
          label: "Bio paragraphs",
          value: s.about.bioParagraphs.join("\n"),
          kind: "textarea",
          rows: 8,
          hint: "One paragraph per line. Text between two asterisks, *like this*, shows in orange.",
        },
        {
          name: "corePillars",
          label: "Core pillars",
          value: s.about.corePillars.join("\n"),
          kind: "textarea",
          rows: 4,
          hint: "One pillar per line.",
        },
      ]}
    />
  );
}

export function ContactSettingsForm({ initialSettings: s }: FormProps) {
  return (
    <SectionForm
      title="Contact"
      onSave={updateSiteContact}
      fields={[
        text("email", "Email", s.contact.email),
        text("availabilityStatus", "Availability status", s.contact.availabilityStatus),
        text("preferredMethod", "Preferred contact method", s.contact.preferredMethod),
      ]}
    />
  );
}

// Socials and navigation are arrays; edited as JSON because the actions already validate each item.
export function SocialLinksForm({ initialSettings: s }: FormProps) {
  return (
    <SectionForm
      title="Socials"
      onSave={(fd) => updateSiteSocials(String(fd.get("json") ?? "[]"))}
      fields={[
        {
          name: "json",
          label: "Social links (JSON)",
          value: JSON.stringify(s.socials, null, 2),
          kind: "textarea",
          rows: 10,
          hint: "Each item: platform, url, label, enabled, displayOrder.",
        },
      ]}
    />
  );
}

export function NavigationSettingsForm({ initialSettings: s }: FormProps) {
  return (
    <SectionForm
      title="Navigation"
      onSave={(fd) => updateSiteNavigation(String(fd.get("json") ?? "[]"))}
      fields={[
        {
          name: "json",
          label: "Navigation links (JSON)",
          value: JSON.stringify(s.navigation, null, 2),
          kind: "textarea",
          rows: 10,
          hint: "Each item: label, href, order, enabled.",
        },
      ]}
    />
  );
}

export function FooterSettingsForm({ initialSettings: s }: FormProps) {
  return (
    <SectionForm
      title="Footer"
      onSave={updateSiteFooter}
      fields={[
        text("copyrightText", "Copyright text", s.footer.copyrightText),
        text("tagline", "Tagline", s.footer.tagline),
      ]}
    />
  );
}

export function TimelineSettingsForm({ initialSettings: s }: FormProps) {
  return (
    <SectionForm
      title="Timeline"
      onSave={updateSiteTimeline}
      fields={[
        {
          name: "timelineYear",
          label: "Timeline year",
          value: s.timelineYear?.toString() ?? "",
          hint: "A year from 2000 to 2100. Leave empty to clear it.",
        },
      ]}
    />
  );
}

export function SeoSettingsForm({ initialSettings: s }: FormProps) {
  return (
    <SectionForm
      title="SEO"
      onSave={updateSiteSeo}
      fields={[
        text("title", "Title", s.seo.title),
        { name: "description", label: "Description", value: s.seo.description ?? "", kind: "textarea", rows: 3 },
        text("ogImageUrl", "OG image URL", s.seo.ogImageUrl),
        { name: "noIndex", label: "Hide from search engines (noindex)", value: s.seo.noIndex ?? false, kind: "checkbox" },
      ]}
    />
  );
}
