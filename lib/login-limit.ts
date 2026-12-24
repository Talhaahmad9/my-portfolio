import "server-only";
import { createHmac } from "crypto";
import { isIP } from "net";
import { connectDB } from "@/lib/db/mongo";
import { LoginAttemptModel } from "@/lib/db/models/LoginAttempt";

const WINDOW_MS = 15 * 60 * 1000;
const PAIR_LIMIT = 5;
const IP_LIMIT = 20;

// IPv4 stays whole; IPv6 is cut to its /64; IPv4-mapped IPv6 becomes IPv4.
export function normalizeIp(raw: string): string {
  const ip = raw.trim().split("%")[0] ?? "";
  if (isIP(ip) !== 6) return ip || "unknown";

  // URL gives the canonical form: lowercase hex, "::" compression, no dotted tail.
  const canonical = new URL(`http://[${ip}]`).hostname.slice(1, -1);
  const [head = "", tail] = canonical.split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const groups = [...left, ...Array<string>(8 - left.length - right.length).fill("0"), ...right];

  if (groups.slice(0, 5).every((g) => g === "0") && groups[5] === "ffff") {
    const [high = 0, low = 0] = groups.slice(6).map((g) => parseInt(g, 16));
    return [high >> 8, high & 255, low >> 8, low & 255].join(".");
  }
  return `${groups.slice(0, 4).join(":")}::/64`;
}

// Vercel overwrites these headers, so a visitor cannot choose their own value.
export function getClientIp(headers: Headers): string {
  const ip = headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0];
  return normalizeIp(ip ?? "");
}

function hashKey(...parts: string[]): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("Missing environment variable: AUTH_SECRET");
  return createHmac("sha256", secret).update(JSON.stringify(parts)).digest("hex");
}

let indexReady: Promise<unknown> | null = null;

async function prepare(): Promise<void> {
  await connectDB();
  indexReady ??= LoginAttemptModel.createIndexes().catch((error: unknown) => {
    indexReady = null;
    throw error;
  });
  await indexReady;
}

// Adds one attempt in a single atomic update and returns the new total.
async function countAttempt(id: string, limit: number): Promise<number> {
  const now = new Date();
  const later = new Date(now.getTime() + WINDOW_MS);
  // Checked here too: the TTL index can delete old records late.
  const live = { $gt: ["$expiresAt", now] };

  const record = await LoginAttemptModel.findOneAndUpdate(
    { _id: id },
    [
      {
        $set: {
          count: { $cond: [live, { $add: ["$count", 1] }, 1] },
          expiresAt: { $cond: [live, "$expiresAt", later] },
        },
      },
      // Reaching the limit starts a full block; later attempts do not extend it.
      { $set: { expiresAt: { $cond: [{ $eq: ["$count", limit] }, later, "$expiresAt"] } } },
    ],
    { upsert: true, returnDocument: "after", updatePipeline: true }
  ).lean();

  if (!record) throw new Error("Login attempt counter was not saved");
  return record.count;
}

// Counted before the password check, so parallel guesses cannot pass the limit.
// Any database error throws, which refuses the login.
export async function registerAttempt(ip: string, email: string): Promise<boolean> {
  await prepare();
  if ((await countAttempt(hashKey(ip, email), PAIR_LIMIT)) > PAIR_LIMIT) return false;
  return (await countAttempt(hashKey(ip), IP_LIMIT)) <= IP_LIMIT;
}

export async function clearAttempts(ip: string, email: string): Promise<void> {
  await LoginAttemptModel.deleteOne({ _id: hashKey(ip, email) });
  // The successful attempt was counted against the IP too; give it back.
  await LoginAttemptModel.updateOne({ _id: hashKey(ip), count: { $gt: 0 } }, { $inc: { count: -1 } });
}
