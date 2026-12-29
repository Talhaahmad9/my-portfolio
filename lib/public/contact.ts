// The contact sentence's choices and its email link. Runs in the browser and in unit tests.

export const CONTACT_CHOICES = {
  what: {
    label: "What you need",
    options: ["a web app", "an AI feature", "an online store", "a full-stack developer", "something else"],
  },
  who: { label: "Who it is for", options: ["my startup", "my business", "our team", "a side project"] },
  when: { label: "When to start", options: ["this month", "in a month or two", "whenever it fits"] },
};

/** `picked` is what, who and when. Not URLSearchParams: some email apps show its "+" as a plus. */
export function mailtoHref(email: string, [what, who, when]: string[]): string {
  const subject = `I need ${what}`;
  const body = `Hi Talha,\r\n\r\nI need ${what} for ${who}, and I want to start ${when}.\r\n\r\n`;
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
