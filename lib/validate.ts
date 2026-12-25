import { z } from "zod";
import { LOOP_KEYS } from "@/lib/cms/loop-keys";
import { normalizeProjectBadgeLabel } from "@/lib/project-badges";
import { normalizePlainText } from "@/lib/sanitize";

// ── Auth ──────────────────────────────────────────────────────────────────────

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

// ── Shared ────────────────────────────────────────────────────────────────────

export const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");

const MISSING = "is missing";

const text = (max: number) =>
  z
    .string({ error: MISSING })
    .overwrite(normalizePlainText)
    .trim()
    .max(max, `is too long (max ${max} characters)`);

const required = (max: number) => text(max).min(1, MISSING);

const list = <T extends z.ZodType>(item: T, max: number) =>
  z.array(item).max(max, `has too many entries (max ${max})`);

const textList = (max: number, length: number) =>
  list(text(length), max).transform((items) => items.filter(Boolean));

function isBlank(value: unknown): boolean {
  if (typeof value === "string") return value.trim() === "";
  if (value && typeof value === "object") return Object.values(value).every(isBlank);
  return value === undefined || value === null;
}

/** Rows of a form. Empty rows are dropped. Errors keep the row's place on screen. */
function rows<S extends z.ZodRawShape>(shape: S, max: number) {
  const row = z.object(shape);

  return z.array(z.record(z.string(), z.unknown())).transform((items, ctx) => {
    const kept: z.output<typeof row>[] = [];

    items.forEach((item, index) => {
      if (isBlank(item)) return;
      const result = row.safeParse(item);
      if (result.success) {
        kept.push(result.data);
        return;
      }
      for (const issue of result.error.issues) {
        ctx.addIssue({ code: "custom", message: issue.message, path: [index, ...issue.path] });
      }
    });

    if (kept.length > max) {
      ctx.addIssue({ code: "custom", message: `has too many entries (max ${max})` });
    }
    return kept;
  });
}

/** A form field holding JSON. Bad JSON is an error, never an empty value. */
function json<T extends z.ZodType>(schema: T) {
  return z
    .string()
    .transform((raw, ctx): unknown => {
      try {
        return JSON.parse(raw);
      } catch {
        ctx.addIssue({ code: "custom", message: "could not be read (bad JSON)" });
        return z.NEVER;
      }
    })
    .pipe(schema);
}

// ── Project ───────────────────────────────────────────────────────────────────

const link = text(500).refine(
  (value) => value === "" || (/^https?:\/\//i.test(value) && URL.canParse(value)),
  "must be a link starting with https:// or http://"
);

const oneOf = <const T extends readonly string[]>(values: T) =>
  z.union([z.literal(""), z.enum(values)], { error: "is not one of the choices" });

const title = required(120);

const slug = required(80).regex(
  /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  "can only use lowercase letters, numbers and single hyphens"
);

const caseStudy = z.object({
  lead: text(600).default(""),
  steps: rows({ title: required(80), text: required(600) }, 8).default([]),
  sections: rows({ heading: required(120), text: required(3000) }, 8).default([]),
  facts: rows({ label: required(40), value: required(120) }, 10).default([]),
});

/**
 * Every field of the project form. All are optional: a field that was not sent
 * stays as it is, and an empty string clears an optional one.
 */
export const projectSchema = z
  .object({
    title,
    slug,
    tagline: text(200),
    shortDescription: text(500),
    longDescription: text(5000),
    badge: text(40).transform((value) => normalizeProjectBadgeLabel(value) ?? ""),
    githubUrl: link,
    demoUrl: link,
    documentationUrl: link,
    architectureDiagramUrl: link,
    architectureOverview: text(2000),
    publicationStatus: z.enum(["draft", "published", "archived"]),
    projectType: oneOf(["personal", "commercial", "open_source", "client", "academic"]),
    category: oneOf(["ai_agents", "fullstack", "systems", "cloud_devops", "frontend", "other"]),
    imageFit: z.enum(["cover", "contain"]),
    loopKey: oneOf(LOOP_KEYS),
    isFeatured: z.enum(["true", "false", "on"]).transform((value) => value !== "false"),
    displayOrder: z
      .string()
      .trim()
      .regex(/^(-?\d{1,6})?$/, "must be a whole number")
      .transform(Number),
    outcomes: json(textList(20, 300)),
    technicalDecisions: json(
      rows(
        {
          title: required(150),
          context: required(2000),
          decision: required(2000),
          consequences: textList(10, 300).default([]),
        },
        12
      )
    ),
    challenges: json(
      rows(
        {
          title: required(150),
          problem: required(2000),
          solution: required(2000),
          impact: required(2000),
        },
        12
      )
    ),
    metrics: json(rows({ label: required(80), value: required(80), change: text(80).optional() }, 12)),
    seo: json(
      z.object({
        metaTitle: text(120).default(""),
        metaDescription: text(300).default(""),
        keywords: textList(20, 50).default([]),
      })
    ),
    caseStudy: json(caseStudy),
    skillIds: json(list(objectIdSchema, 50)),
    roleIds: json(list(objectIdSchema, 20)),
    // Only matched against the stored pictures, which may be older relative paths.
    existingImages: json(list(z.string().max(2000), 12)),
  })
  .partial();

export const createProjectSchema = projectSchema.extend({ title, slug });

export const MAX_PROJECT_IMAGES = 12;

const FIELD_NAMES: Record<string, string> = {
  title: "Title",
  slug: "Slug",
  tagline: "Tagline",
  shortDescription: "Short description",
  longDescription: "Long description",
  badge: "Badge",
  githubUrl: "GitHub URL",
  demoUrl: "Live URL",
  documentationUrl: "Documentation URL",
  architectureDiagramUrl: "Architecture diagram URL",
  architectureOverview: "Architecture overview",
  publicationStatus: "Publication status",
  projectType: "Project type",
  category: "Category",
  imageFit: "Image fit",
  loopKey: "Loop",
  isFeatured: "Featured",
  displayOrder: "Display order",
  outcomes: "Outcome",
  technicalDecisions: "Technical decision",
  challenges: "Challenge",
  metrics: "Metric",
  seo: "SEO",
  metaTitle: "Meta title",
  metaDescription: "Meta description",
  keywords: "Keyword",
  lead: "Case study lead",
  steps: "Case study step",
  sections: "Case study section",
  facts: "Case study fact",
  caseStudy: "Case study",
  skillIds: "Skill",
  roleIds: "Role",
  existingImages: "Image",
};

/** "Case study step 2: text is missing" */
function describeIssue(path: PropertyKey[], message: string): string {
  // The group name adds nothing once the field inside it is named.
  const parts = (path[0] === "caseStudy" || path[0] === "seo") && path.length > 1 ? path.slice(1) : path;
  const [head, ...rest] = parts;
  let name = FIELD_NAMES[String(head)] ?? String(head);

  if (typeof rest[0] === "number") name += ` ${(rest.shift() as number) + 1}`;
  if (rest.length === 0) return `${name} ${message}`;

  const inner = rest.map((part) => (typeof part === "number" ? part + 1 : String(part))).join(" ");
  return `${name}: ${inner} ${message}`;
}

export type ProjectFormResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; field: string };

/** Reads only the fields that were sent, then checks them. Reports the first problem. */
export function parseProjectForm<S extends typeof projectSchema | typeof createProjectSchema>(
  formData: FormData,
  schema: S
): ProjectFormResult<z.output<S>> {
  const raw: Record<string, string> = {};
  for (const key of Object.keys(projectSchema.shape)) {
    const value = formData.get(key);
    if (typeof value === "string") raw[key] = value;
  }

  const result = schema.safeParse(raw);
  if (result.success) return { success: true, data: result.data as z.output<S> };

  const issue = result.error.issues[0];
  return {
    success: false,
    error: describeIssue(issue.path, issue.message),
    field: String(issue.path[0]),
  };
}

// ── Award score ───────────────────────────────────────────────────────────────

const wholeNumber = (name: string, min: number) =>
  z
    .number()
    .int(`${name} must be a whole number`)
    .min(min, `${name} must be at least ${min}`)
    .max(1_000_000, `${name} must be at most 1,000,000`)
    .nullable()
    .optional();

/** null clears the pair, and leaving both out keeps what is stored. */
export const scoreFields = {
  scoreValue: wholeNumber("Score value", 0),
  scoreMax: wholeNumber("Score maximum", 1),
};

export function checkScore(
  { scoreValue, scoreMax }: { scoreValue?: number | null; scoreMax?: number | null },
  ctx: z.RefinementCtx
): void {
  if ((scoreValue === undefined) !== (scoreMax === undefined) || (scoreValue === null) !== (scoreMax === null)) {
    ctx.addIssue({ code: "custom", message: "Score value and Score maximum: fill in both or neither" });
    return;
  }
  if (typeof scoreValue === "number" && typeof scoreMax === "number" && scoreValue > scoreMax) {
    ctx.addIssue({ code: "custom", message: "Score value cannot be more than Score maximum" });
  }
}

// ── Timeline ──────────────────────────────────────────────────────────────────

/** An empty box clears the year. */
export const timelineYearSchema = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || (/^\d{4}$/.test(value) && Number(value) >= 2000 && Number(value) <= 2100),
    "Timeline year must be a year from 2000 to 2100"
  )
  .transform((value) => (value === "" ? null : Number(value)));

// ── Resume ────────────────────────────────────────────────────────────────────

export const resumeSchema = z.object({
  label: z.string().min(1, "Label is required"),
  fileUrl: z.string().url("Must be a valid URL"),
});

export const certificationSchema = z.object({
  publicId: z.string().min(1).optional().or(z.literal("")),
  name: z.string().min(1, "Name is required"),
  issuer: z.string().min(1, "Issuer is required"),
  imageUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  removeImage: z.boolean().optional().default(false),
});

/** The name used in the home page's Courses line. Empty clears it. */
export const shortNameSchema = z
  .string()
  .overwrite(normalizePlainText)
  .trim()
  .max(60, "Short name is too long (max 60 characters)");

// ── Inferred types ────────────────────────────────────────────────────────────

export type LoginInput = z.infer<typeof loginSchema>;
export type ResumeInput = z.infer<typeof resumeSchema>;
