import { describe, expect, it } from "vitest";

import {
  buildNewsFeedItems,
  latestObservationPerListing,
  priceChangePercent,
  summarizeNewsFeed,
  type NewsListingSnapshot,
} from "@/lib/data/news-feed";

const WINDOW_START = "2026-12-01T00:00:00.000Z";

function listing(
  overrides: Partial<NewsListingSnapshot> & { id: string },
): NewsListingSnapshot {
  return {
    title: "크레스티드 게코 릴리화이트",
    url: `https://example.com/${overrides.id}`,
    platformName: "피들",
    platformId: "platform-feedle",
    morphName: "릴리화이트",
    morphSlug: "lilly-white",
    currentPrice: 50_000,
    firstSeenAt: "2026-11-01T00:00:00.000Z",
    lastSeenAt: "2026-12-01T06:00:00.000Z",
    ...overrides,
  };
}

describe("latestObservationPerListing", () => {
  it("keeps the last observation of each listing regardless of input order", () => {
    const latest = latestObservationPerListing([
      { listingId: "a", price: 50_000, observedAt: "2026-12-01T03:00:00.000Z" },
      { listingId: "a", price: 40_000, observedAt: "2026-12-01T05:00:00.000Z" },
      { listingId: "b", price: 70_000, observedAt: "2026-12-01T04:00:00.000Z" },
    ]);

    expect(latest.get("a")?.price).toBe(40_000);
    expect(latest.get("b")?.price).toBe(70_000);
  });
});

describe("buildNewsFeedItems", () => {
  it("puts a listing first seen inside the window into the new feed", () => {
    const items = buildNewsFeedItems({
      newListings: [
        listing({
          id: "new-1",
          firstSeenAt: "2026-12-01T05:30:00.000Z",
          currentPrice: 45_000,
        }),
      ],
      changedObservations: [],
      previousPrices: new Map(),
      windowStart: WINDOW_START,
    });

    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      id: "new-1",
      kind: "NEW",
      currentPrice: 45_000,
      observedAt: "2026-12-01T05:30:00.000Z",
    });
  });

  it("drops a listing that was seen for the first time before the window", () => {
    const items = buildNewsFeedItems({
      newListings: [
        listing({ id: "old-1", firstSeenAt: "2026-11-20T00:00:00.000Z" }),
      ],
      changedObservations: [],
      previousPrices: new Map(),
      windowStart: WINDOW_START,
    });

    expect(items).toHaveLength(0);
  });

  it("marks a lower current price as a price drop with the previous price", () => {
    const items = buildNewsFeedItems({
      newListings: [],
      changedObservations: [
        {
          listing: listing({ id: "drop-1", currentPrice: 100_000 }),
          observedAt: "2026-12-01T06:00:00.000Z",
        },
      ],
      previousPrices: new Map([["drop-1", 120_000]]),
      windowStart: WINDOW_START,
    });

    expect(items[0]).toMatchObject({
      kind: "PRICE_DROP",
      previousPrice: 120_000,
      currentPrice: 100_000,
      observedAt: "2026-12-01T06:00:00.000Z",
    });
    expect(priceChangePercent(120_000, 100_000)).toBe(-17);
  });

  it("marks a higher current price as a price rise", () => {
    const items = buildNewsFeedItems({
      newListings: [],
      changedObservations: [
        {
          listing: listing({ id: "rise-1", currentPrice: 90_000 }),
          observedAt: "2026-12-01T06:00:00.000Z",
        },
      ],
      previousPrices: new Map([["rise-1", 80_000]]),
      windowStart: WINDOW_START,
    });

    expect(items[0]?.kind).toBe("PRICE_RISE");
  });

  it("skips an observation whose price did not change", () => {
    const items = buildNewsFeedItems({
      newListings: [],
      changedObservations: [
        {
          listing: listing({ id: "same-1", currentPrice: 50_000 }),
          observedAt: "2026-12-01T06:00:00.000Z",
        },
      ],
      previousPrices: new Map([["same-1", 50_000]]),
      windowStart: WINDOW_START,
    });

    expect(items).toHaveLength(0);
  });

  it("does not show a new listing twice as a price change", () => {
    const items = buildNewsFeedItems({
      newListings: [
        listing({
          id: "new-drop",
          firstSeenAt: "2026-12-01T02:00:00.000Z",
          currentPrice: 40_000,
        }),
      ],
      changedObservations: [
        {
          listing: listing({
            id: "new-drop",
            firstSeenAt: "2026-12-01T02:00:00.000Z",
            currentPrice: 40_000,
          }),
          observedAt: "2026-12-01T07:00:00.000Z",
        },
      ],
      previousPrices: new Map([["new-drop", 60_000]]),
      windowStart: WINDOW_START,
    });

    expect(items).toHaveLength(1);
    expect(items[0]?.kind).toBe("NEW");
  });

  it("leaves out placeholder and zero prices", () => {
    const items = buildNewsFeedItems({
      newListings: [
        listing({ id: "placeholder", firstSeenAt: "2026-12-01T02:00:00.000Z", currentPrice: 9_999_999 }),
        listing({ id: "zero", firstSeenAt: "2026-12-01T02:00:00.000Z", currentPrice: 0 }),
      ],
      changedObservations: [
        {
          listing: listing({ id: "old-placeholder", currentPrice: 9_999_999 }),
          observedAt: "2026-12-01T06:00:00.000Z",
        },
        {
          listing: listing({ id: "old-zero", currentPrice: 0 }),
          observedAt: "2026-12-01T06:00:00.000Z",
        },
      ],
      previousPrices: new Map([
        ["old-placeholder", 30_000],
        ["old-zero", 30_000],
      ]),
      windowStart: WINDOW_START,
    });

    expect(items).toHaveLength(0);
  });

  it("keeps the newest items first", () => {
    const items = buildNewsFeedItems({
      newListings: [
        listing({ id: "older", firstSeenAt: "2026-12-01T01:00:00.000Z" }),
        listing({ id: "newer", firstSeenAt: "2026-12-01T08:00:00.000Z" }),
      ],
      changedObservations: [
        {
          listing: listing({ id: "changed", currentPrice: 40_000 }),
          observedAt: "2026-12-01T04:00:00.000Z",
        },
      ],
      previousPrices: new Map([["changed", 50_000]]),
      windowStart: WINDOW_START,
    });

    expect(items.map(({ id }) => id)).toEqual(["newer", "changed", "older"]);
  });
});

describe("summarizeNewsFeed", () => {
  it("counts each feed kind", () => {
    const items = buildNewsFeedItems({
      newListings: [
        listing({ id: "new-1", firstSeenAt: "2026-12-01T02:00:00.000Z" }),
        listing({ id: "new-2", firstSeenAt: "2026-12-01T03:00:00.000Z" }),
      ],
      changedObservations: [
        {
          listing: listing({ id: "drop", currentPrice: 40_000 }),
          observedAt: "2026-12-01T05:00:00.000Z",
        },
        {
          listing: listing({ id: "rise", currentPrice: 60_000 }),
          observedAt: "2026-12-01T06:00:00.000Z",
        },
      ],
      previousPrices: new Map([
        ["drop", 50_000],
        ["rise", 50_000],
      ]),
      windowStart: WINDOW_START,
    });

    expect(summarizeNewsFeed(items)).toEqual({
      totalCount: 4,
      newCount: 2,
      dropCount: 1,
      riseCount: 1,
    });
  });
});
