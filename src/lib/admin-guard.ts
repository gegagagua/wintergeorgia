import "server-only";
import { headers } from "next/headers";
import { checkAdmin } from "./admin-auth";

/**
 * Call first in every admin server action. Middleware only guards `/admin`
 * URLs, and an action can be posted to any page of the site.
 */
export async function requireAdmin(): Promise<void> {
  if (checkAdmin((await headers()).get("authorization")) !== "ok") throw new Error("unauthorized");
}
