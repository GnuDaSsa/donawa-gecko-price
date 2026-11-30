import type { Metadata } from "next";

import { HomeMarketPage } from "@/components/home-market-page";
import { catalogSearchTerms, searchTermKey } from "@/lib/data/catalog-search-terms";

export const metadata: Metadata = { alternates: { canonical: "/" } };
export const revalidate = 300;
export const dynamicParams = false;

export function generateStaticParams() {
  return Array.from(catalogSearchTerms, (term) => ({ key: searchTermKey(term) }));
}

export default async function CatalogSearch({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  return <HomeMarketPage query={Buffer.from(key, "base64url").toString("utf8")} />;
}
