import { describe, expect, it } from "vitest";

import {
  buildPriceDistribution,
  buildPricePlotScale,
} from "@/lib/data/price-statistics";

describe("price distribution", () => {
  it("calculates R-7 quartiles for a known series", () => {
    const result = buildPriceDistribution([50, 10, 40, 20, 30]);

    expect(result).toMatchObject({
      count: 5,
      min: 10,
      q1: 20,
      median: 30,
      q3: 40,
      max: 50,
      lowerWhisker: 10,
      upperWhisker: 50,
      outliers: [],
    });
    expect(result?.mean).toBe(30);
  });

  it("keeps a high outlier outside the upper whisker", () => {
    const result = buildPriceDistribution([10, 20, 20, 30, 200]);

    expect(result?.upperWhisker).toBe(30);
    expect(result?.outliers).toEqual([200]);
    expect(result?.max).toBe(200);
  });

  it("returns undefined for an empty or invalid pool", () => {
    expect(buildPriceDistribution([])).toBeUndefined();
    expect(buildPriceDistribution([Number.NaN, Number.POSITIVE_INFINITY])).toBeUndefined();
  });

  it("keeps a singleton distribution stable", () => {
    expect(buildPriceDistribution([320_000])).toEqual({
      count: 1,
      min: 320_000,
      q1: 320_000,
      median: 320_000,
      q3: 320_000,
      max: 320_000,
      mean: 320_000,
      lowerWhisker: 320_000,
      upperWhisker: 320_000,
      outliers: [],
      excludedPlaceholderCount: 0,
    });
  });

  it("leaves 9-filled placeholder asks out of the quartiles, mean, and max", () => {
    const stats = buildPriceDistribution([
      130_000,
      240_000,
      99_999_999,
      9_999_999,
    ])!;

    expect(stats).toMatchObject({
      count: 2,
      min: 130_000,
      median: 185_000,
      max: 240_000,
      outliers: [],
      excludedPlaceholderCount: 2,
    });
    expect(stats.mean).toBe(185_000);
  });

  it("keeps real high asks and short 9 prices in the distribution", () => {
    const stats = buildPriceDistribution([999_999, 35_000_000])!;

    expect(stats.count).toBe(2);
    expect(stats.max).toBe(35_000_000);
    expect(stats.excludedPlaceholderCount).toBe(0);
  });

  it("drops zero-price asks instead of showing them as the minimum", () => {
    const stats = buildPriceDistribution([0, 130_000])!;

    expect(stats.count).toBe(1);
    expect(stats.min).toBe(130_000);
  });
});

describe("price plot scale", () => {
  it("fills the canvas with the measured band when nothing overflows", () => {
    const stats = buildPriceDistribution([10, 20, 20, 30, 40])!;
    const scale = buildPricePlotScale(stats);

    expect(scale.hasOverflow).toBe(false);
    expect(scale.axisMax).toBe(40);
    expect(scale.bandHeight).toBe(100);
    expect(scale.position(10)).toBe(0);
    expect(scale.position(40)).toBe(100);
    expect(scale.position(25)).toBeCloseTo(50);
  });

  it("stops the measured band at the whisker when a far ask overflows", () => {
    const stats = buildPriceDistribution([20_000, 50_000, 130_000, 800_000, 10_000_000])!;
    const scale = buildPricePlotScale(stats);

    expect(stats.upperWhisker).toBe(800_000);
    expect(scale.hasOverflow).toBe(true);
    expect(scale.axisMax).toBe(800_000);
    expect(scale.bandHeight).toBe(84);
    expect(scale.position(20_000)).toBe(0);
    expect(scale.position(800_000)).toBe(84);
    expect(scale.position(10_000_000)).toBe(84);
  });

  it("keeps a flat distribution on the middle of the band", () => {
    const stats = buildPriceDistribution([320_000, 320_000, 320_000])!;
    const scale = buildPricePlotScale(stats);

    expect(scale.hasOverflow).toBe(false);
    expect(scale.position(320_000)).toBe(50);
  });
});
