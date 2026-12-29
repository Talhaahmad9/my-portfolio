// The project form's state, and how it maps to and from a stored project. Safe to import anywhere.
import type { IProject } from "@/lib/db/models/Project";
import type { LoopKey } from "@/lib/cms/loop-keys";
import type { PublicationStatus } from "@/lib/cms/types";

// Rows carry an id so a moved row keeps its inputs and focus. It is not saved.
export type StepRow = { id: string; title: string; text: string };
export type SectionRow = { id: string; heading: string; text: string };
export type FactRow = { id: string; label: string; value: string };

export interface CaseStudyForm {
  lead: string;
  steps: StepRow[];
  sections: SectionRow[];
  facts: FactRow[];
}

export interface TechnicalDecisionForm {
  title: string;
  context: string;
  decision: string;
  consequences: string[];
}

export interface TechnicalChallengeForm {
  title: string;
  problem: string;
  solution: string;
  impact: string;
}

export interface MetricForm {
  label: string;
  value: string;
  change?: string;
}

export interface ProjectFormState {
  // Live / Legacy
  title: string;
  githubUrl: string;
  badge: string;
  displayOrder: number;
  isFeatured: boolean;
  imageFit: "cover" | "contain";
  existingImages: string[];
  newImages: File[];

  // Canonical V2
  slug: string;
  tagline: string;
  shortDescription: string;
  longDescription: string;
  publicationStatus: PublicationStatus;
  projectType: string;
  category: string;
  documentationUrl: string;
  demoUrl: string;

  // Relationships
  selectedSkillIds: string[];
  selectedRoleIds: string[];

  // Architecture
  architectureOverview: string;
  architectureDiagramUrl: string;
  outcomesStr: string;
  technicalDecisions: TechnicalDecisionForm[];
  challenges: TechnicalChallengeForm[];
  metrics: MetricForm[];

  // Case study
  loopKey: LoopKey | "";
  caseStudy: CaseStudyForm;

  // SEO
  metaTitle: string;
  metaDescription: string;
  keywordsStr: string;
}

export const initialFormState: ProjectFormState = {
  title: "",
  githubUrl: "",
  badge: "",
  displayOrder: 0,
  isFeatured: false,
  imageFit: "cover",
  existingImages: [],
  newImages: [],

  slug: "",
  tagline: "",
  shortDescription: "",
  longDescription: "",
  publicationStatus: "draft",
  projectType: "personal",
  category: "fullstack",
  documentationUrl: "",
  demoUrl: "",

  selectedSkillIds: [],
  selectedRoleIds: [],

  architectureOverview: "",
  architectureDiagramUrl: "",
  outcomesStr: "",
  technicalDecisions: [],
  challenges: [],
  metrics: [],

  loopKey: "",
  caseStudy: { lead: "", steps: [], sections: [], facts: [] },

  metaTitle: "",
  metaDescription: "",
  keywordsStr: "",
};

let lastRowId = 0;
export const newRowId = (): string => `row-${++lastRowId}`;

export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s-]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function toFormState(project: IProject): ProjectFormState {
  const study = project.caseStudy;

  return {
    title: project.title ?? "",
    githubUrl: project.githubUrl ?? "",
    badge: project.badge ?? "",
    displayOrder: project.displayOrder ?? 0,
    isFeatured: project.isFeatured ?? false,
    imageFit: project.imageFit ?? "cover",
    existingImages: Array.isArray(project.images) ? project.images : [],
    newImages: [],

    slug: project.slug ?? generateSlug(project.title ?? ""),
    tagline: project.tagline ?? "",
    shortDescription: project.shortDescription ?? "",
    longDescription: project.longDescription ?? "",
    publicationStatus: project.publicationStatus ?? "draft",
    // No fallback: saving an untouched project must not give it a type or category.
    projectType: project.projectType ?? "",
    category: project.category ?? "",
    documentationUrl: project.documentationUrl ?? "",
    demoUrl: project.demoUrl ?? "",

    selectedSkillIds: (project.skillIds ?? []).map((id) => String(id)),
    selectedRoleIds: (project.roleIds ?? []).map((id) => String(id)),

    architectureOverview: project.architectureOverview ?? "",
    architectureDiagramUrl: project.architectureDiagramUrl ?? "",
    outcomesStr: (project.outcomes ?? []).join("\n"),
    technicalDecisions: (project.technicalDecisions ?? []).map((td) => ({
      title: td.title || "",
      context: td.context || "",
      decision: td.decision || "",
      consequences: td.consequences ?? [],
    })),
    challenges: (project.challenges ?? []).map((tc) => ({
      title: tc.title || "",
      problem: tc.problem || "",
      solution: tc.solution || "",
      impact: tc.impact || "",
    })),
    metrics: (project.metrics ?? []).map((m) => ({
      label: m.label || "",
      value: m.value || "",
      change: m.change,
    })),

    loopKey: project.loopKey ?? "",
    caseStudy: {
      lead: study?.lead ?? "",
      steps: (study?.steps ?? []).map(({ title, text }) => ({ id: newRowId(), title, text })),
      sections: (study?.sections ?? []).map(({ heading, text }) => ({ id: newRowId(), heading, text })),
      facts: (study?.facts ?? []).map(({ label, value }) => ({ id: newRowId(), label, value })),
    },

    metaTitle: project.seo?.metaTitle ?? "",
    metaDescription: project.seo?.metaDescription ?? "",
    keywordsStr: (project.seo?.keywords ?? []).join(", "),
  };
}

/** Every row is sent, empty ones too, so an error can name the row the admin sees. */
export function buildSubmitFormData(form: ProjectFormState): FormData {
  const payload = new FormData();
  const withoutId = <T extends { id: string }>(rows: T[]) =>
    rows.map((row) => Object.fromEntries(Object.entries(row).filter(([key]) => key !== "id")));

  const fields = [
    "title", "githubUrl", "badge", "imageFit", "slug", "tagline", "shortDescription",
    "longDescription", "publicationStatus", "projectType", "category", "documentationUrl",
    "demoUrl", "architectureOverview", "architectureDiagramUrl", "loopKey",
  ] as const;
  for (const field of fields) payload.set(field, form[field]);

  payload.set("displayOrder", String(form.displayOrder));
  payload.set("isFeatured", String(form.isFeatured));
  payload.set("existingImages", JSON.stringify(form.existingImages));
  form.newImages.forEach((file) => payload.append("images", file));

  payload.set("skillIds", JSON.stringify(form.selectedSkillIds));
  payload.set("roleIds", JSON.stringify(form.selectedRoleIds));

  payload.set("outcomes", JSON.stringify(form.outcomesStr.split("\n").map((s) => s.trim()).filter(Boolean)));
  payload.set("technicalDecisions", JSON.stringify(form.technicalDecisions));
  payload.set("challenges", JSON.stringify(form.challenges));
  payload.set("metrics", JSON.stringify(form.metrics));

  payload.set(
    "caseStudy",
    JSON.stringify({
      lead: form.caseStudy.lead,
      steps: withoutId(form.caseStudy.steps),
      sections: withoutId(form.caseStudy.sections),
      facts: withoutId(form.caseStudy.facts),
    })
  );

  // Always sent, so emptying all three boxes clears what is stored.
  payload.set(
    "seo",
    JSON.stringify({
      metaTitle: form.metaTitle,
      metaDescription: form.metaDescription,
      keywords: form.keywordsStr.split(",").map((k) => k.trim()).filter(Boolean),
    })
  );

  return payload;
}
