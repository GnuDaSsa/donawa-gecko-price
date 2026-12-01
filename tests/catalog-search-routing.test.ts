import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { middleware } from "@/middleware";

function destination(path: string) {
  const response = middleware(new NextRequest(new URL(path, "https://example.org")));
  const rewrite = response.headers.get("x-middleware-rewrite");
  return rewrite ? new URL(rewrite) : undefined;
}

describe("search routing", () => {
  it("uses the first q and shares each public term across both search URLs", () => {
    const direct = destination("/search?q=릴리화이트");
    const legacy = destination("/?q=%20릴리화이트%20&q=카푸치노");
    expect(direct?.pathname).toMatch(/^\/search\/catalog\//);
    expect(legacy?.pathname).toBe(direct?.pathname);
    expect(legacy?.searchParams.has("q")).toBe(false);
    expect(destination("/search?q=카푸치노")?.pathname).not.toBe(direct?.pathname);
  });

  it("keeps free-form terms on the dynamic search route and plain home static", () => {
    const freeForm = "새 키워드 / 100%";
    const path = `?q=${encodeURIComponent(freeForm)}`;
    const legacy = destination(`/${path}`);
    expect(legacy?.pathname).toBe("/search");
    expect(legacy?.searchParams.get("q")).toBe(freeForm);
    expect(destination(`/search${path}`)).toBeUndefined();
    expect(destination("/")).toBeUndefined();
  });
});
