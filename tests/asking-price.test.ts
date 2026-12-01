import { describe, expect, it } from "vitest";

import { isPlaceholderPrice, isQuotablePrice } from "@/lib/asking-price";
import { listings } from "@/lib/data/listings";
import { formatAskingPrice, formatListingPrice } from "@/lib/format";

describe("placeholder asking prices", () => {
  it("recognises 9-filled asks from seven digits", () => {
    expect(isPlaceholderPrice(9_999_999)).toBe(true);
    expect(isPlaceholderPrice(99_999_999)).toBe(true);
    expect(isPlaceholderPrice(999_999)).toBe(false);
    expect(isPlaceholderPrice(9_999_998)).toBe(false);
    expect(isPlaceholderPrice(35_000_000)).toBe(false);
    expect(isPlaceholderPrice(undefined)).toBe(false);
  });

  it("counts only positive, non-placeholder asks as quotable", () => {
    expect(isQuotablePrice(240_000)).toBe(true);
    expect(isQuotablePrice(0)).toBe(false);
    expect(isQuotablePrice(99_999_999)).toBe(false);
    expect(isQuotablePrice(undefined)).toBe(false);
  });

  it("prints 가격 문의 instead of a placeholder or missing price", () => {
    const sample = listings[0];

    expect(formatAskingPrice(240_000)).toBe("240,000원");
    expect(formatAskingPrice(99_999_999)).toBe("가격 문의");
    expect(formatAskingPrice(undefined)).toBe("가격 문의");
    expect(formatListingPrice({ ...sample, currentPrice: 9_999_999 })).toBe(
      "가격 문의",
    );
    expect(formatListingPrice({ ...sample, currentPrice: 240_000 })).toBe(
      "240,000원",
    );
  });
});
