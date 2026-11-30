import { Buffer } from "node:buffer";

import { morphs } from "@/lib/data/morphs";
import { traits } from "@/lib/data/traits";

// Only dictionary terms get shared HTML. Free-form input stays request-scoped.
export const catalogSearchTerms = new Set(
  [...morphs, ...traits].flatMap(({ nameKo, nameEn, aliases }) => [
    nameKo, nameEn, ...aliases,
  ]),
);

export function searchTermKey(term: string) {
  return Buffer.from(term, "utf8").toString("base64url");
}
