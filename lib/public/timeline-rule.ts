// The timeline's date rules, all in UTC. No database import, so unit tests and the browser can use it.
import type { DatePrecision } from "@/lib/cms/types";

export interface TimelineEntry {
  id: string;
  label: string;
  /** The sentence: `title` in bold, then who, then the summary. */
  title: string;
  by?: string;
  summary?: string;
  dates: string;
  /** Months counted from year 0 (year * 12 + month). */
  start: number;
  /** The last month lit. `null` runs on. */
  end: number | null;
  dot: boolean;
}

export interface Timeline {
  entries: TimelineEntry[];
  years: number[];
  /** The year shown first. */
  year: number;
}

export interface TimelineDates {
  startDate?: Date;
  startDatePrecision?: DatePrecision;
  endDate?: Date;
  endDatePrecision?: DatePrecision;
  isCurrent?: boolean;
}

interface Stored {
  _id: { toString(): string };
  summary?: string;
}

export interface TimelineSources {
  roles: (Stored & TimelineDates & { roleTitle: string; organization: string })[];
  education: (Stored & TimelineDates & { degree: string; institution: string })[];
  events: (Stored & TimelineDates & { title: string; organizer?: string })[];
  awards: (Stored & { title: string; placement?: string; issuer?: string; date: Date; relatedEventId?: { toString(): string } })[];
  timelineYear?: number;
}

const monthOf = (date: Date, precision: DatePrecision | undefined, yearMonth: number) =>
  date.getUTCFullYear() * 12 + (precision === "year" ? yearMonth : date.getUTCMonth());

const beforeComma = (title: string) => title.split(",")[0].trim();

/** `start` is null when unknown. An `end` of undefined means the start month only. */
function span(record: TimelineDates) {
  const start = record.startDate ? monthOf(record.startDate, record.startDatePrecision, 0) : null;
  const end = record.endDate ? monthOf(record.endDate, record.endDatePrecision, 11) : record.isCurrent ? null : undefined;
  return { start, end };
}

export function buildTimeline(sources: TimelineSources, formatDates: (record: TimelineDates) => string): Timeline {
  const awarded = new Set(sources.awards.map((award) => award.relatedEventId?.toString()));
  const dated = (record: Stored & TimelineDates) => ({
    id: record._id.toString(),
    summary: record.summary || undefined,
    dates: formatDates(record),
    ...span(record),
  });

  const found = [
    ...sources.roles.map((role) => ({
      ...dated(role),
      label: `${beforeComma(role.roleTitle)}, ${role.organization}`,
      title: role.roleTitle,
      by: role.organization,
      kind: "bar",
    })),
    ...sources.education.map((school) => ({
      ...dated(school),
      label: `${school.degree}, ${school.institution}`,
      title: school.degree,
      by: school.institution,
      kind: "bar",
    })),
    ...sources.events
      .filter((event) => !awarded.has(event._id.toString()))
      .map((event) => ({ ...dated(event), label: event.title, title: event.title, by: event.organizer || undefined, kind: "event" })),
    ...sources.awards.map((award) => ({
      ...dated({ _id: award._id, summary: award.summary, startDate: award.date, startDatePrecision: "month" }),
      label: award.placement ? `${award.placement}, ${beforeComma(award.title)}` : beforeComma(award.title),
      title: award.placement ? `${award.placement}, ${award.title}` : award.title,
      by: award.issuer || undefined,
      kind: "award",
    })),
  ];

  const years = [...new Set(found.flatMap((e) => (e.start === null ? [] : [Math.floor(e.start / 12)])))].sort((a, b) => a - b);
  const set = sources.timelineYear;
  const year = set !== undefined && years.includes(set) ? set : (years.at(-1) ?? 0);

  const entries = found
    .map(({ kind, start: known, end: last, ...entry }) => {
      const start = known ?? year * 12;
      const end = last === undefined ? start : last;
      return { ...entry, start, end, dot: kind === "award" || (kind === "event" && end === start) };
    })
    .sort((a, b) => a.start - b.start);

  return { entries, years, year };
}

const covers = (entry: TimelineEntry, from: number, to: number) => entry.start <= to && (entry.end === null || entry.end >= from);

export const entriesInYear = (entries: TimelineEntry[], year: number) =>
  entries.filter((entry) => covers(entry, year * 12, year * 12 + 11));

/** What was happening in one month: dots first, then the latest to start. */
export const entriesInMonth = (entries: TimelineEntry[], month: number) =>
  entries.filter((entry) => covers(entry, month, month)).sort((a, b) => Number(b.dot) - Number(a.dot) || b.start - a.start);
