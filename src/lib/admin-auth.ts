export type AdminAuth = "ok" | "denied" | "unconfigured";

function sameString(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

/**
 * Basic-auth check shared by the middleware and by every admin server action.
 * ADMIN_ALLOWED_EMAILS format: `user:password,user2:password2`.
 * Unset: open in development, refused in production.
 */
export function checkAdmin(authorization: string | null): AdminAuth {
  const raw = process.env.ADMIN_ALLOWED_EMAILS;
  if (!raw) {
    return process.env.NODE_ENV === "production" && !process.env.GW_ADMIN_UNSAFE_OPEN
      ? "unconfigured"
      : "ok";
  }
  if (!authorization?.startsWith("Basic ")) return "denied";
  let credentials: string;
  try {
    const bytes = Uint8Array.from(atob(authorization.slice("Basic ".length)), (c) => c.charCodeAt(0));
    credentials = new TextDecoder().decode(bytes);
  } catch {
    return "denied";
  }
  if (!/^[^:]+:.+$/.test(credentials)) return "denied";
  return raw.split(",").some((pair) => sameString(pair.trim(), credentials)) ? "ok" : "denied";
}
