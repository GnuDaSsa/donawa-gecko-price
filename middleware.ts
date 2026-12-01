import { NextRequest, NextResponse } from "next/server";

import { catalogSearchTerms, searchTermKey } from "@/lib/data/catalog-search-terms";

// OpenNext's Cloudflare target requires Edge Middleware.
export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const term = url.searchParams.get("q")?.trim();
  if (term && catalogSearchTerms.has(term)) {
    url.pathname = `/search/catalog/${searchTermKey(term)}`;
    url.searchParams.delete("q");
    return NextResponse.rewrite(url);
  }
  if (url.pathname === "/" && term) {
    url.pathname = "/search";
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    { source: "/", has: [{ type: "query", key: "q" }] },
    { source: "/search", has: [{ type: "query", key: "q" }] },
  ],
};
