export interface PriceDistributionStats {
  count: number;
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
  mean: number;
  lowerWhisker: number;
  upperWhisker: number;
  outliers: number[];
}

function quantile(sorted: number[], percentile: number): number {
  const index = (sorted.length - 1) * percentile;
  const lowerIndex = Math.floor(index);
  const upperIndex = Math.ceil(index);

  if (lowerIndex === upperIndex) {
    return sorted[lowerIndex];
  }

  const weight = index - lowerIndex;
  return sorted[lowerIndex] * (1 - weight) + sorted[upperIndex] * weight;
}

export interface PricePlotScale {
  /** Highest price placed on the vertical axis. */
  axisMax: number;
  /** Share of the canvas height (0–100) the min–axisMax band fills. */
  bandHeight: number;
  /** True when asks above the whisker are drawn in the overflow band. */
  hasOverflow: boolean;
  /** Bottom offset (0–100) of a price on the canvas. */
  position: (price: number) => number;
}

/**
 * Lays out the vertical boxplot axis. A few asks far above the whisker would
 * otherwise flatten the box against the floor, so the measured band stops at
 * the upper whisker and the rest of those asks sit in a short overflow band
 * above a break line.
 */
export function buildPricePlotScale(
  stats: PriceDistributionStats,
  overflowBandHeight = 84,
): PricePlotScale {
  const hasOverflow =
    stats.outliers.length > 0 && stats.max > stats.upperWhisker;
  const axisMax = hasOverflow ? stats.upperWhisker : stats.max;
  const bandHeight = hasOverflow ? overflowBandHeight : 100;
  const span = axisMax - stats.min;

  return {
    axisMax,
    bandHeight,
    hasOverflow,
    position: (price: number) => {
      if (span <= 0) {
        return bandHeight / 2;
      }
      const ratio = (price - stats.min) / span;
      return Math.min(bandHeight, Math.max(0, ratio * bandHeight));
    },
  };
}

/**
 * Builds a Tukey boxplot distribution from asking prices.
 * Quartiles use linear interpolation (R-7), and whiskers end at the
 * furthest observed price within 1.5 × IQR rather than at the fence itself.
 */
export function buildPriceDistribution(
  prices: number[],
): PriceDistributionStats | undefined {
  const sorted = prices
    .filter((price) => Number.isFinite(price) && price >= 0)
    .sort((a, b) => a - b);

  if (sorted.length === 0) {
    return undefined;
  }

  const min = sorted[0];
  const max = sorted.at(-1)!;
  const q1 = quantile(sorted, 0.25);
  const median = quantile(sorted, 0.5);
  const q3 = quantile(sorted, 0.75);
  const mean = sorted.reduce((sum, price) => sum + price, 0) / sorted.length;
  const iqr = q3 - q1;
  const lowerFence = q1 - 1.5 * iqr;
  const upperFence = q3 + 1.5 * iqr;
  const inRange = sorted.filter(
    (price) => price >= lowerFence && price <= upperFence,
  );

  return {
    count: sorted.length,
    min,
    q1,
    median,
    q3,
    max,
    mean,
    lowerWhisker: inRange[0] ?? min,
    upperWhisker: inRange.at(-1) ?? max,
    outliers: sorted.filter(
      (price) => price < lowerFence || price > upperFence,
    ),
  };
}
