import type { CSSProperties } from "react";

import { isPlaceholderPrice } from "@/lib/asking-price";
import {
  buildPriceDistribution,
  buildPricePlotScale,
} from "@/lib/data/price-statistics";
import { formatKRW } from "@/lib/format";
import type { Listing } from "@/lib/types";

function roundedKRW(value: number): string {
  return formatKRW(Math.round(value));
}

export function PriceDistribution({ listings }: { listings: Listing[] }) {
  const stats = buildPriceDistribution(
    listings.flatMap(({ currentPrice }) =>
      currentPrice === undefined ? [] : [currentPrice],
    ),
  );

  if (!stats) {
    const placeholderOnly = listings.some(({ currentPrice }) =>
      isPlaceholderPrice(currentPrice),
    );

    return (
      <section
        className="price-distribution price-distribution--empty"
        id="price-distribution"
        aria-labelledby="price-distribution-title"
      >
        <div>
          <h2 id="price-distribution-title">가격 분포</h2>
        </div>
        <p>
          {placeholderOnly
            ? "가격 문의로 표시된 매물만 있어 분포를 계산하지 않았습니다"
            : "분포 계산 대상 없음"}
        </p>
      </section>
    );
  }

  const scale = buildPricePlotScale(stats);
  const position = (value: number) => scale.position(value);
  const q1Position = position(stats.q1);
  const q3Position = position(stats.q3);
  const rawBoxHeight = q3Position - q1Position;
  const boxHeight = Math.max(rawBoxHeight, 7.5);
  const boxBottom = Math.min(
    scale.bandHeight - boxHeight,
    Math.max(0, q1Position - (boxHeight - rawBoxHeight) / 2),
  );

  const plotStyle = {
    "--lower-whisker": `${position(stats.lowerWhisker)}%`,
    "--upper-whisker": `${position(stats.upperWhisker)}%`,
    "--box-bottom": `${boxBottom}%`,
    "--box-height": `${boxHeight}%`,
    "--median": `${position(stats.median)}%`,
  } as CSSProperties;
  const outlierRows = 3;
  const baseLabel = `${stats.count}건의 가격 분포. 최저 ${roundedKRW(stats.min)}, 25% ${roundedKRW(stats.q1)}, 중앙값 ${roundedKRW(stats.median)}, 75% ${roundedKRW(stats.q3)}, 최고 ${roundedKRW(scale.axisMax)}`;
  const ariaLabel = scale.hasOverflow
    ? `${baseLabel}. 축 위쪽은 분포 밖 가격 ${stats.outliers.length}건으로, 가장 높은 호가는 ${roundedKRW(stats.max)}`
    : baseLabel;

  return (
    <section
      className="price-distribution"
      id="price-distribution"
      aria-labelledby="price-distribution-title"
    >
      <div className="price-distribution__header">
        <div>
          <h2 id="price-distribution-title">현재 매물 가격 분포</h2>
        </div>
        <div className="price-distribution__summary">
          <span>호가 중앙값</span>
          <strong>{roundedKRW(stats.median)}</strong>
          <small>
            평균 {roundedKRW(stats.mean)} ·{" "}
            {stats.excludedPlaceholderCount > 0
              ? `가격 문의 ${stats.excludedPlaceholderCount}건 제외`
              : "전체 매물 기준"}
          </small>
        </div>
      </div>

      <div
        className="boxplot"
        style={plotStyle}
        role="img"
        aria-label={ariaLabel}
      >
        <div className="boxplot__vertical-layout">
          <div className="boxplot__canvas" aria-hidden="true">
            <span className="boxplot__axis" />
            <span className="boxplot__whisker" />
            <span className="boxplot__cap boxplot__cap--low" />
            <span className="boxplot__cap boxplot__cap--high" />
            <span className="boxplot__box" />
            <span className="boxplot__median" />
            {scale.hasOverflow && (
              <span
                className="boxplot__break"
                style={{ bottom: `${scale.bandHeight}%` }}
              />
            )}
            {scale.hasOverflow &&
              stats.outliers.map((price, index) => (
                <span
                  className="boxplot__outlier"
                  key={`${price}-${index}`}
                  style={{
                    bottom: `${scale.bandHeight + 4 + (index % outlierRows) * 4}%`,
                    left: `calc(50% + ${
                      ((Math.floor(index / outlierRows) % 5) - 2) * 13
                    }px)`,
                  }}
                  title={roundedKRW(price)}
                />
              ))}
          </div>
          <div className="boxplot__ends" aria-hidden="true">
            <span><small>최고</small>{roundedKRW(stats.max)}</span>
            <span><small>최저</small>{roundedKRW(stats.min)}</span>
          </div>
        </div>
      </div>

      <dl className="distribution-stats">
        <div>
          <dt>최저</dt>
          <dd>{roundedKRW(stats.min)}</dd>
        </div>
        <div>
          <dt>25%</dt>
          <dd>{roundedKRW(stats.q1)}</dd>
        </div>
        <div className="distribution-stats__median">
          <dt>중앙값</dt>
          <dd>{roundedKRW(stats.median)}</dd>
        </div>
        <div>
          <dt>75%</dt>
          <dd>{roundedKRW(stats.q3)}</dd>
        </div>
        <div>
          <dt>최고</dt>
          <dd>{roundedKRW(scale.axisMax)}</dd>
        </div>
      </dl>

      {stats.outliers.length > 0 && (
        <div className="distribution-outliers">
          <strong>
            분포 밖 가격 {stats.outliers.length}건 · 최고 {roundedKRW(stats.max)}
          </strong>
          <div>
            {stats.outliers.map((price, index) => (
              <span key={`${price}-label-${index}`}>{roundedKRW(price)}</span>
            ))}
          </div>
        </div>
      )}

      {stats.excludedPlaceholderCount > 0 && (
        <p className="distribution-excluded">
          9가 반복된 자리표시 호가 {stats.excludedPlaceholderCount}건은 가격 분포와
          평균·최고가에서 뺐습니다.
        </p>
      )}
    </section>
  );
}
