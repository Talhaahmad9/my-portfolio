/** The meta description of /cv. An empty value drops out of the sentence. */
export function cvDescription({ fullName, headline, location }: { fullName: string; headline: string; location: string }): string {
  const who = [fullName.trim(), headline.trim()].filter(Boolean).join(", ");
  const where = location.trim() ? ` in ${location.trim()}` : "";
  return `The resume of ${who || "Talha Ahmad"}${where}: experience, projects, competition results, education and skills.`;
}
