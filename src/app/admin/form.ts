import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { CATALOG_TAG } from "@/lib/catalog";

/** Shared pieces of the admin's server actions. */

export const blank = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);
export const text = (max: number) => z.preprocess(blank, z.string().trim().max(max).optional());
export const int = (min: number, max: number) => z.coerce.number().int().min(min).max(max);
export const flag = z.preprocess((v) => v === "on", z.boolean());
export const id = z.preprocess(blank, z.uuid().optional());
export const webUrl = z.preprocess(blank, z.url({ protocol: /^https?$/ }).max(500).optional());

export async function database() {
  const [{ db }, schema] = await Promise.all([import("@/db/client"), import("@/db/schema")]);
  return { db, schema };
}

export async function audit(action: string, entity: string, entityId: string | undefined, diff: unknown) {
  const { db, schema } = await database();
  await db.insert(schema.auditLog).values({ action, entity, entityId, diff });
}

export function done(page: string, error?: string): never {
  redirect(`/admin/${page}?${error ? `error=${error}` : "saved=1"}` as never);
}

export function publishCatalog() {
  revalidateTag(CATALOG_TAG);
  revalidatePath("/", "layout");
}
