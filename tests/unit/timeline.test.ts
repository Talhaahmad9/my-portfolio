import { describe, expect, test } from "vitest";
import { buildTimeline, entriesInMonth, entriesInYear, type TimelineSources } from "@/lib/public/timeline-rule";

const day = (value: string) => new Date(`${value}T00:00:00Z`);
const month = (year: number, m: number) => year * 12 + m - 1;

const build = (sources: Partial<TimelineSources>) =>
  buildTimeline({ roles: [], education: [], events: [], awards: [], ...sources }, () => "");

type Role = TimelineSources["roles"][number];
const role = (fields: Partial<Role>): Role => ({ _id: "r", roleTitle: "Director, Modules and Operations", organization: "TechNova", ...fields });
const march: Partial<Role> = { startDate: day("2026-03-01"), startDatePrecision: "month" };

type Event = TimelineSources["events"][number];
const event = (fields: Partial<Event>): Event => ({ _id: "e", title: "Build Night", startDate: day("2026-03-01"), startDatePrecision: "month", ...fields });

const award = { _id: "a", title: "Guilty By Data, DevDay 2026", placement: "1st place", date: day("2026-04-01") };

const onlyRole = (fields: Partial<Role>) => build({ roles: [role(fields)] }).entries[0];

describe("date rules", () => {
  test("an end month is included", () => {
    const { entries } = build({ roles: [role({ ...march, endDate: day("2026-08-01"), endDatePrecision: "month" })] });
    expect(entries[0]).toMatchObject({ start: month(2026, 3), end: month(2026, 8), dot: false });
    expect(entriesInMonth(entries, month(2026, 8))).toHaveLength(1);
    expect(entriesInMonth(entries, month(2026, 9))).toHaveLength(0);
    expect(entriesInMonth(entries, month(2026, 2))).toHaveLength(0);
  });

  test("months are read in UTC", () => {
    const start = new Date("2026-03-31T23:00:00Z");
    expect(onlyRole({ startDate: start, startDatePrecision: "day" }).start).toBe(month(2026, 3));
  });

  test("year precision is January for a start and December for an end", () => {
    const entry = onlyRole({ startDate: day("2025-06-01"), startDatePrecision: "year", endDate: day("2026-01-01"), endDatePrecision: "year" });
    expect(entry).toMatchObject({ start: month(2025, 1), end: month(2026, 12) });
  });

  test("with no end date, a current entry runs on and any other has its start month only", () => {
    expect(onlyRole({ ...march, isCurrent: true }).end).toBeNull();
    expect(onlyRole(march)).toMatchObject({ end: month(2026, 3), dot: false });
  });

  test("with no start date, it counts from January of the opening year", () => {
    const degree = { _id: "s", degree: "BS", institution: "IoBM", isCurrent: true, endDate: day("2027-01-01"), endDatePrecision: "year" as const };
    const { entries } = build({ awards: [award], education: [degree] });
    expect(entries.find((e) => e.id === "s")).toMatchObject({ start: month(2026, 1), end: month(2027, 12) });
  });

  test("an entry that runs past the year is in both years", () => {
    const { entries } = build({ roles: [role({ startDate: day("2025-11-01"), startDatePrecision: "month", isCurrent: true })] });
    expect(entriesInYear(entries, 2025)).toHaveLength(1);
    expect(entriesInYear(entries, 2026)).toHaveLength(1);
    expect(entriesInYear(entries, 2024)).toHaveLength(0);
  });

  test("awards are dots, and events are dots only inside one month", () => {
    const longer = event({ _id: "long", endDate: day("2026-04-02"), endDatePrecision: "day" });
    const { entries } = build({ awards: [award], events: [event({}), longer] });
    expect(Object.fromEntries(entries.map((e) => [e.id, e.dot]))).toEqual({ a: true, e: true, long: false });
  });

  test("a month lists dots first", () => {
    const { entries } = build({ roles: [role({ ...march, isCurrent: true })], awards: [award] });
    expect(entriesInMonth(entries, month(2026, 4)).map((e) => e.id)).toEqual(["a", "r"]);
  });
});

describe("years", () => {
  const old = role({ _id: "old", startDate: day("2024-02-01"), startDatePrecision: "month", isCurrent: true });

  test("are offered only when an entry starts in them", () => {
    expect(build({ roles: [old], awards: [award] }).years).toEqual([2024, 2026]);
  });

  test("open on the set year, or the latest one when it is empty or has no entries", () => {
    const sources = { roles: [old], awards: [award] };
    expect(build({ ...sources, timelineYear: 2024 }).year).toBe(2024);
    expect(build(sources).year).toBe(2026);
    expect(build({ ...sources, timelineYear: 2025 }).year).toBe(2026);
  });

  test("are none without entries", () => {
    expect(build({}).years).toEqual([]);
  });
});

describe("text", () => {
  test("an event linked to a published award is left out", () => {
    const { entries } = build({ events: [event({ _id: "e" }), event({ _id: "other" })], awards: [{ ...award, relatedEventId: "e" }] });
    expect(entries.map((e) => e.id).sort()).toEqual(["a", "other"]);
  });

  test("labels are short and the sentence keeps the full title", () => {
    const { entries } = build({
      roles: [role(march)],
      education: [{ _id: "s", degree: "BS Computer Science", institution: "IoBM" }],
      awards: [award, { ...award, _id: "plain", placement: undefined }],
    });
    expect(Object.fromEntries(entries.map((e) => [e.id, e.label]))).toEqual({
      r: "Director, TechNova",
      s: "BS Computer Science, IoBM",
      a: "1st place, Guilty By Data",
      plain: "Guilty By Data",
    });
    expect(entries.find((e) => e.id === "a")!.title).toBe("1st place, Guilty By Data, DevDay 2026");
    expect(entries.find((e) => e.id === "plain")!.title).toBe(award.title);
  });
});
