import { afterEach, describe, expect, it, vi } from "vitest";
import { checkAdmin } from "./admin-auth";

const basic = (s: string) => `Basic ${Buffer.from(s, "utf8").toString("base64")}`;

describe("checkAdmin", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("accepts a listed pair and rejects everything else", () => {
    vi.stubEnv("ADMIN_ALLOWED_EMAILS", "owner@example.com:pa:ss, second:პაროლი");
    expect(checkAdmin(basic("owner@example.com:pa:ss"))).toBe("ok");
    expect(checkAdmin(basic("second:პაროლი"))).toBe("ok");
    expect(checkAdmin(basic("owner@example.com:pa"))).toBe("denied");
    expect(checkAdmin(basic("owner@example.com:"))).toBe("denied");
    expect(checkAdmin("Basic %%%")).toBe("denied");
    expect(checkAdmin(null)).toBe("denied");
  });

  it("never opens production without credentials", () => {
    vi.stubEnv("ADMIN_ALLOWED_EMAILS", "");
    vi.stubEnv("GW_ADMIN_UNSAFE_OPEN", "");
    vi.stubEnv("NODE_ENV", "production");
    expect(checkAdmin(null)).toBe("unconfigured");
  });
});
