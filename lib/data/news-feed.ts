import { isQuotablePrice } from "@/lib/asking-price";

/** 피드에 모으는 기간. 수집기가 5분마다 돌기 때문에 48시간이면 새 매물이 충분히 쌓인다. */
export const NEWS_WINDOW_HOURS = 48;

export type NewsItemKind = "NEW" | "PRICE_DROP" | "PRICE_RISE";

/** 피드 카드 하나를 그리는 데 필요한 매물 정보. DB 행을 그대로 쓰지 않는다. */
export interface NewsListingSnapshot {
  id: string;
  title: string;
  url: string;
  imageUrl?: string;
  platformName: string;
  platformId: string;
  morphName?: string;
  morphSlug?: string;
  currentPrice?: number;
  firstSeenAt: string;
  lastSeenAt: string;
}

export interface NewsObservation {
  listingId: string;
  price: number;
  observedAt: string;
}

export interface NewsFeedItem {
  id: string;
  kind: NewsItemKind;
  title: string;
  url: string;
  imageUrl?: string;
  platformName: string;
  platformId: string;
  morphName?: string;
  morphSlug?: string;
  currentPrice: number;
  previousPrice?: number;
  /** 새 매물은 처음 확인한 시각, 가격 변동은 마지막으로 가격이 바뀐 시각. */
  observedAt: string;
  firstSeenAt: string;
  lastSeenAt: string;
}

export interface NewsFeedSummary {
  totalCount: number;
  newCount: number;
  dropCount: number;
  riseCount: number;
}

/**
 * 같은 매물의 가격 이력이 window 안에 여러 번 찍히면 마지막 관측만 남긴다.
 * 입력 정렬과 무관하게 observed_at이 가장 늦은 행을 고른다.
 */
export function latestObservationPerListing(
  observations: NewsObservation[],
): Map<string, NewsObservation> {
  const latest = new Map<string, NewsObservation>();

  for (const observation of observations) {
    const current = latest.get(observation.listingId);
    if (
      !current ||
      observation.observedAt > current.observedAt ||
      (observation.observedAt === current.observedAt && observation.price !== current.price)
    ) {
      latest.set(observation.listingId, observation);
    }
  }

  return latest;
}

/** 인하·인상률(%). 반올림한 정수로 표시한다. */
export function priceChangePercent(previousPrice: number, currentPrice: number): number {
  return Math.round(((currentPrice - previousPrice) / previousPrice) * 100);
}

/**
 * 새 매물과 가격 변동을 한 목록으로 만든다.
 *
 * - 첫 확인이 window 안이면 '새 매물'이고, 같은 매물의 가격 변동으로는 넣지 않는다.
 * - 가격 변동은 window 직전에 마지막으로 확인한 가격과 지금 호가를 비교한다.
 *   비교할 이전 가격이 없거나, 자리표시 호가·0원이면 넣지 않는다.
 * - window 밖에서 처음 본 매물은 새 매물이 아니다.
 */
export function buildNewsFeedItems({
  newListings,
  changedObservations,
  previousPrices,
  windowStart,
}: {
  newListings: NewsListingSnapshot[];
  changedObservations: Array<{ listing: NewsListingSnapshot; observedAt: string }>;
  previousPrices: Map<string, number>;
  windowStart: string;
}): NewsFeedItem[] {
  const items: NewsFeedItem[] = [];
  const seen = new Set<string>();

  for (const listing of newListings) {
    if (seen.has(listing.id)) continue;
    if (listing.firstSeenAt < windowStart) continue;
    if (!isQuotablePrice(listing.currentPrice)) continue;

    items.push({
      id: listing.id,
      kind: "NEW",
      title: listing.title,
      url: listing.url,
      imageUrl: listing.imageUrl,
      platformName: listing.platformName,
      platformId: listing.platformId,
      morphName: listing.morphName,
      morphSlug: listing.morphSlug,
      currentPrice: listing.currentPrice,
      observedAt: listing.firstSeenAt,
      firstSeenAt: listing.firstSeenAt,
      lastSeenAt: listing.lastSeenAt,
    });
    seen.add(listing.id);
  }

  for (const { listing, observedAt } of changedObservations) {
    if (seen.has(listing.id)) continue;
    if (listing.firstSeenAt >= windowStart) continue;

    const previousPrice = previousPrices.get(listing.id);
    if (!isQuotablePrice(previousPrice)) continue;
    if (!isQuotablePrice(listing.currentPrice)) continue;
    if (previousPrice === listing.currentPrice) continue;

    items.push({
      id: listing.id,
      kind: listing.currentPrice < previousPrice ? "PRICE_DROP" : "PRICE_RISE",
      title: listing.title,
      url: listing.url,
      imageUrl: listing.imageUrl,
      platformName: listing.platformName,
      platformId: listing.platformId,
      morphName: listing.morphName,
      morphSlug: listing.morphSlug,
      currentPrice: listing.currentPrice,
      previousPrice,
      observedAt,
      firstSeenAt: listing.firstSeenAt,
      lastSeenAt: listing.lastSeenAt,
    });
    seen.add(listing.id);
  }

  return items.sort(
    (left, right) =>
      right.observedAt.localeCompare(left.observedAt) || left.id.localeCompare(right.id),
  );
}

export function summarizeNewsFeed(items: NewsFeedItem[]): NewsFeedSummary {
  let newCount = 0;
  let dropCount = 0;
  let riseCount = 0;

  for (const item of items) {
    if (item.kind === "NEW") newCount += 1;
    else if (item.kind === "PRICE_DROP") dropCount += 1;
    else riseCount += 1;
  }

  return { totalCount: items.length, newCount, dropCount, riseCount };
}
