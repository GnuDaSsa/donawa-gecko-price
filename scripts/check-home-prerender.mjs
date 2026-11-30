import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const manifest = JSON.parse(readFileSync(".next/prerender-manifest.json", "utf8"));
assert.equal(manifest.routes["/"]?.initialRevalidateSeconds, 300,
  "The home route must serve prebuilt HTML and refresh after five minutes.");

// CI builds with the bundled listings. Check for an actual price card in initial HTML.
const html = readFileSync(".next/server/app/index.html", "utf8");
assert.match(html, /class="morph-card__market"/, "The first response must contain the catalog.");
assert.doesNotMatch(html, /<section[^>]*class="brand-intro\b/, "A splash screen covers the catalog.");

const searchKey = Buffer.from("릴리화이트").toString("base64url");
const searchPath = `/search/catalog/${searchKey}`;
for (const path of ["/trait/tricolor", searchPath]) {
  assert.equal(manifest.routes[path]?.initialRevalidateSeconds, 300,
    `${path} must serve prebuilt HTML and refresh after five minutes.`);
}
const searchHtml = readFileSync(`.next/server/app${searchPath}.html`, "utf8");
assert.match(searchHtml, /릴리화이트’ 검색 결과/);
assert.match(searchHtml, /href="\/morph\/lilly-white"/);
assert.doesNotMatch(searchHtml, /href="\/morph\/cappuccino"/);
