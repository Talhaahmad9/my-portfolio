// The Courses sentence. No database import, so unit tests can use it.
import { numberWord } from "./recognition";

export interface Course {
  publicId: string;
  name: string;
  shortName?: string;
  issuer: string;
}

export type SentencePart = string | { publicId: string; label: string };

export function shortCourseName({ name, shortName }: Pick<Course, "name" | "shortName">): string {
  return shortName?.trim() || name.split(/ [–-] | \(/)[0].trim();
}

/** The sentence as text and links, in the order given. */
export function coursesSentence(courses: Course[]): SentencePart[] {
  const count = courses.length;
  if (!count) return [];

  const shared = courses.every((course) => course.issuer === courses[0].issuer);
  const noun = count === 1 ? " course" : shared ? "" : " courses";
  const from = shared ? ` on ${courses[0].issuer}` : "";

  return [
    `${numberWord(count)}${noun}${from}: `,
    ...courses.flatMap((course, i): SentencePart[] => [
      { publicId: course.publicId, label: shortCourseName(course) },
      (shared ? "" : ` (${course.issuer})`) + (i === count - 1 ? "." : i === count - 2 ? " and " : ", "),
    ]),
  ];
}
