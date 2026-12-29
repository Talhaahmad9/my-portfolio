"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import mongoose from "mongoose";
import { ICaseStudy, IProject, ISEOOverride, ProjectModel } from "@/lib/db/models/Project";
import { EventModel } from "@/lib/db/models/Event";
import { AwardModel } from "@/lib/db/models/Award";
import { connectDB } from "@/lib/db/mongo";
import {
  createProjectSchema,
  MAX_PROJECT_IMAGES,
  objectIdSchema,
  parseProjectForm,
  projectSchema,
} from "@/lib/validate";
import {
  cleanupObsoleteR2Objects,
  rollbackR2Uploads,
  uploadToR2,
} from "@/lib/r2";
import { readUploads } from "@/lib/file-type";
import { PROJECT_IMAGE_TYPES, PROJECT_IMAGE_TYPES_MESSAGE } from "@/lib/upload-limits";
import { checkAdmin } from "@/lib/admin/require-admin";
import { validateRoleIds, validateSkillIds } from "@/lib/admin/project-validation";
import { toPlainProject } from "@/lib/admin/to-plain-project";

export interface ActionResult<T> {
  success: boolean;
  error?: string;
  /** The form field the error belongs to. */
  field?: string;
  data?: T;
  dependencies?: {
    events?: Array<{ id: string; title: string }>;
    awards?: Array<{ id: string; title: string }>;
  };
}

const TOO_MANY_IMAGES = `Image: a project can have at most ${MAX_PROJECT_IMAGES}`;

interface UploadedImagesResult {
  keys: string[];
  urls: string[];
}

async function uploadImages(files: File[]): Promise<UploadedImagesResult> {
  if (files.length === 0) {
    return { keys: [], urls: [] };
  }

  const checked = await readUploads(files, PROJECT_IMAGE_TYPES, PROJECT_IMAGE_TYPES_MESSAGE);
  const keys: string[] = [];
  const urls: string[] = [];

  for (const file of checked) {
    try {
      const key = `projects/${Date.now()}-${randomUUID()}-${file.baseName}.${file.extension}`;

      const res = await uploadToR2(file.buffer, key, file.type);
      keys.push(res.key);
      urls.push(res.url);
    } catch (error) {
      if (keys.length > 0) {
        await rollbackR2Uploads(keys);
      }
      throw error;
    }
  }

  return { keys, urls };
}

function getImageFiles(formData: FormData): File[] {
  return formData
    .getAll("images")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);
}

function hasCaseStudy(study: ICaseStudy): boolean {
  return Boolean(study.lead || study.steps?.length || study.sections?.length || study.facts?.length);
}

function hasSeo(seo: ISEOOverride): boolean {
  return Boolean(seo.metaTitle || seo.metaDescription || seo.keywords?.length);
}

function slugTaken(slug: string): ActionResult<never> {
  return { success: false, field: "slug", error: `Slug "${slug}" is already in use by another project.` };
}

export async function createProject(formData: FormData): Promise<ActionResult<IProject>> {
  const { error: authError } = await checkAdmin();
  if (authError !== null) {
    return { success: false, error: authError };
  }

  let uploadedKeys: string[] = [];
  try {
    const parsed = parseProjectForm(formData, createProjectSchema);
    if (!parsed.success) return parsed;
    // `existingImages` stays in `fields` on create: it is not in the model, so it is not stored.
    const { skillIds, roleIds, caseStudy, seo, ...fields } = parsed.data;

    await connectDB();
    if (await ProjectModel.exists({ slug: fields.slug })) return slugTaken(fields.slug);

    const skillRes = await validateSkillIds(skillIds);
    if (skillRes.error) return { success: false, field: "skillIds", error: skillRes.error };
    const roleRes = await validateRoleIds(roleIds);
    if (roleRes.error) return { success: false, field: "roleIds", error: roleRes.error };

    const imageFiles = getImageFiles(formData);
    if (imageFiles.length > MAX_PROJECT_IMAGES) return { success: false, error: TOO_MANY_IMAGES };
    const uploaded = await uploadImages(imageFiles);
    uploadedKeys = uploaded.keys;

    const created = await ProjectModel.create({
      // An empty box means the field is not stored at all.
      ...Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== "")),
      images: uploaded.urls,
      skillIds: skillRes.objectIds ?? [],
      roleIds: roleRes.objectIds ?? [],
      caseStudy: caseStudy && hasCaseStudy(caseStudy) ? caseStudy : undefined,
      seo: seo && hasSeo(seo) ? seo : undefined,
    });

    revalidatePath("/admin/dashboard/projects");
    revalidatePath("/");
    revalidatePath("/sitemap.xml");
    revalidatePath("/cv");
    if (created.slug) {
      revalidatePath(`/projects/${created.slug}`);
    }

    return { success: true, data: toPlainProject(created.toObject()) };
  } catch (error: unknown) {
    if (uploadedKeys.length > 0) {
      await rollbackR2Uploads(uploadedKeys);
    }
    const message = error instanceof Error ? error.message : "Failed to create project";
    return { success: false, error: message };
  }
}

export async function updateProject(
  id: string,
  formData: FormData
): Promise<ActionResult<IProject>> {
  const { error: authError } = await checkAdmin();
  if (authError !== null) {
    return { success: false, error: authError };
  }

  let newUploadedKeys: string[] = [];
  try {
    const parsedId = objectIdSchema.safeParse(id);
    if (!parsedId.success) {
      return { success: false, error: "Invalid project id" };
    }

    const parsed = parseProjectForm(formData, projectSchema);
    if (!parsed.success) return parsed;
    const { skillIds, roleIds, caseStudy, seo, existingImages, ...fields } = parsed.data;

    await connectDB();
    const existing = await ProjectModel.findById(parsedId.data).lean<IProject>();
    if (!existing) {
      return { success: false, error: "Project not found" };
    }

    if (fields.slug && (await ProjectModel.exists({ slug: fields.slug, _id: { $ne: parsedId.data } }))) {
      return slugTaken(fields.slug);
    }

    const skillRes = await validateSkillIds(skillIds);
    if (skillRes.error) return { success: false, field: "skillIds", error: skillRes.error };
    const roleRes = await validateRoleIds(roleIds);
    if (roleRes.error) return { success: false, field: "roleIds", error: roleRes.error };

    // A field that was not sent stays as it is. An empty one is removed.
    const setFields: Record<string, unknown> = {};
    const unsetFields: Record<string, 1> = {};
    const stored = existing as unknown as Record<string, unknown>;
    const change = (key: string, value: unknown) => {
      if (value === undefined) return;
      if (value === "") {
        unsetFields[key] = 1;
        return;
      }
      // Do not add an empty list to a project that has none.
      const before = stored[key];
      if (Array.isArray(value) && value.length === 0 && !(Array.isArray(before) && before.length > 0)) return;
      setFields[key] = value;
    };

    for (const [key, value] of Object.entries(fields)) change(key, value);
    change("skillIds", skillRes.objectIds);
    change("roleIds", roleRes.objectIds);
    if (caseStudy) change("caseStudy", hasCaseStudy(caseStudy) ? caseStudy : "");
    if (seo) change("seo", hasSeo(seo) ? seo : "");

    const existingUrls = Array.isArray(existing.images) ? existing.images : [];
    const kept = existingImages ? existingImages.filter((url) => existingUrls.includes(url)) : existingUrls;
    const removed = existingUrls.filter((url) => !kept.includes(url));

    const imageFiles = getImageFiles(formData);
    if (imageFiles.length > 0 && kept.length + imageFiles.length > MAX_PROJECT_IMAGES) {
      return { success: false, error: TOO_MANY_IMAGES };
    }
    const uploaded = await uploadImages(imageFiles);
    newUploadedKeys = uploaded.keys;
    if (removed.length > 0 || uploaded.urls.length > 0) {
      setFields.images = [...kept, ...uploaded.urls];
    }

    const updateOps: { $set?: Record<string, unknown>; $unset?: Record<string, 1> } = {};
    if (Object.keys(setFields).length > 0) updateOps.$set = setFields;
    if (Object.keys(unsetFields).length > 0) updateOps.$unset = unsetFields;

    const updated = await ProjectModel.findByIdAndUpdate(parsedId.data, updateOps, {
      new: true,
      runValidators: true,
    }).lean<IProject>();

    if (!updated) {
      if (newUploadedKeys.length > 0) {
        await rollbackR2Uploads(newUploadedKeys);
      }
      return { success: false, error: "Project not found" };
    }

    if (removed.length > 0) {
      await cleanupObsoleteR2Objects(removed);
    }

    revalidatePath("/admin/dashboard/projects");
    revalidatePath("/");
    revalidatePath("/sitemap.xml");
    revalidatePath("/cv");
    if (updated.slug) {
      revalidatePath(`/projects/${updated.slug}`);
    }
    if (existing.slug && existing.slug !== updated.slug) {
      revalidatePath(`/projects/${existing.slug}`);
    }

    return { success: true, data: toPlainProject(updated) };
  } catch (error: unknown) {
    if (newUploadedKeys.length > 0) {
      await rollbackR2Uploads(newUploadedKeys);
    }
    const message = error instanceof Error ? error.message : "Failed to update project";
    return { success: false, error: message };
  }
}

export async function deleteProject(id: string): Promise<ActionResult<null>> {
  const { error: authError } = await checkAdmin();
  if (authError !== null) {
    return { success: false, error: authError };
  }

  await connectDB();

  if (!objectIdSchema.safeParse(id).success) {
    return { success: false, error: "Invalid project id" };
  }

  const projectObjectId = new mongoose.Types.ObjectId(id);
  let imagesToDelete: string[] = [];
  let deletedSlug: string | undefined;

  const dbSession = await mongoose.startSession();
  try {
    dbSession.startTransaction();

    const project = await ProjectModel.findById(id).session(dbSession).lean<IProject>();
    if (!project) {
      await dbSession.abortTransaction();
      return { success: false, error: "Project not found" };
    }

    imagesToDelete = Array.isArray(project.images) ? [...project.images] : [];
    deletedSlug = project.slug;

    // Dependency check for Event references
    const referencingEvents = await EventModel.find({ projectIds: projectObjectId })
      .session(dbSession)
      .select("title")
      .lean();

    // Dependency check for Award references
    const referencingAwards = await AwardModel.find({ relatedProjectId: projectObjectId })
      .session(dbSession)
      .select("title")
      .lean();

    if (referencingEvents.length > 0 || referencingAwards.length > 0) {
      await dbSession.abortTransaction();

      const eventsList = referencingEvents.map((e) => ({ id: String(e._id), title: e.title }));
      const awardsList = referencingAwards.map((a) => ({ id: String(a._id), title: a.title }));

      let blockerMsg = "Cannot delete Project. It is referenced by incoming graph relationships:\n";
      if (eventsList.length > 0) {
        blockerMsg += `- ${eventsList.length} Event(s): ${eventsList.map((e) => `"${e.title}"`).join(", ")}\n`;
      }
      if (awardsList.length > 0) {
        blockerMsg += `- ${awardsList.length} Award(s): ${awardsList.map((a) => `"${a.title}"`).join(", ")}\n`;
      }

      return {
        success: false,
        error: blockerMsg.trim(),
        dependencies: {
          events: eventsList,
          awards: awardsList,
        },
      };
    }

    const deleteRes = await ProjectModel.deleteOne({ _id: id }).session(dbSession);
    if (deleteRes.deletedCount !== 1) {
      await dbSession.abortTransaction();
      return { success: false, error: "Failed to verify Project deletion count." };
    }

    await dbSession.commitTransaction();
  } catch (txErr: unknown) {
    await dbSession.abortTransaction();
    const txMsg = txErr instanceof Error ? txErr.message : "Database transaction error";
    return { success: false, error: `Transaction failed during project deletion: ${txMsg}` };
  } finally {
    dbSession.endSession();
  }

  // Post-commit R2 cleanup
  if (imagesToDelete.length > 0) {
    await cleanupObsoleteR2Objects(imagesToDelete);
  }

  revalidatePath("/admin/dashboard/projects");
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  revalidatePath("/cv");
  if (deletedSlug) {
    revalidatePath(`/projects/${deletedSlug}`);
  }

  return { success: true, data: null };
}

export async function updateProjectOrder(ids: string[]): Promise<ActionResult<null>> {
  const { error: authError } = await checkAdmin();
  if (authError !== null) {
    return { success: false, error: authError };
  }

  await connectDB();

  const parsed = z.array(objectIdSchema).safeParse(ids);
  if (!parsed.success) {
    return { success: false, error: "Invalid project order payload" };
  }

  try {
    await Promise.all(
      parsed.data.map((projectId, index) =>
        ProjectModel.findByIdAndUpdate(projectId, { displayOrder: index }, { runValidators: true })
      )
    );

    revalidatePath("/admin/dashboard/projects");
    revalidatePath("/");
    revalidatePath("/sitemap.xml");
    revalidatePath("/cv");

    return { success: true, data: null };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update project order";
    return { success: false, error: message };
  }
}
