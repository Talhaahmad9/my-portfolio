import "server-only";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongo";
import { RoleModel } from "@/lib/db/models/Role";
import { SkillModel } from "@/lib/db/models/Skill";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function validateSlugFormat(slug: string): string | null {
  const trimmed = slug.trim().toLowerCase();
  if (!trimmed) {
    return "Slug is required for canonical Projects.";
  }
  if (!SLUG_REGEX.test(trimmed)) {
    return `Malformed slug "${slug}". Slugs must be lowercase, alphanumeric, and hyphen-separated (e.g. "staydue", "multi-agent-simulation-engine").`;
  }
  return null;
}

export async function validateSkillIds(
  skillIds: string[] | undefined
): Promise<{ objectIds?: mongoose.Types.ObjectId[]; error?: string }> {
  if (skillIds === undefined) return {};
  const clean = Array.from(new Set(skillIds.filter((s) => typeof s === "string" && s.trim())));
  if (clean.length === 0) return { objectIds: [] };

  for (const id of clean) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return { error: `Invalid Skill ID syntax: "${id}"` };
    }
  }

  const objectIds = clean.map((id) => new mongoose.Types.ObjectId(id));
  await connectDB();
  const count = await SkillModel.countDocuments({ _id: { $in: objectIds } });
  if (count !== objectIds.length) {
    return { error: "One or more requested Skill IDs do not exist in the database." };
  }

  return { objectIds };
}

export async function validateRoleIds(
  roleIds: string[] | undefined
): Promise<{ objectIds?: mongoose.Types.ObjectId[]; error?: string }> {
  if (roleIds === undefined) return {};
  const clean = Array.from(new Set(roleIds.filter((r) => typeof r === "string" && r.trim())));
  if (clean.length === 0) return { objectIds: [] };

  for (const id of clean) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return { error: `Invalid Role ID syntax: "${id}"` };
    }
  }

  const objectIds = clean.map((id) => new mongoose.Types.ObjectId(id));
  await connectDB();
  const count = await RoleModel.countDocuments({ _id: { $in: objectIds } });
  if (count !== objectIds.length) {
    return { error: "One or more requested Role IDs do not exist in the database." };
  }

  return { objectIds };
}
