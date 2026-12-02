"use client";

import { ChevronDown, ExternalLink, ImageOff } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

import { priceChangePercent, type NewsFeedItem, type NewsItemKind } from "@/lib/data/news-feed";
import { formatKRW, formatObservedAt } from "@/lib/format";
import { isAllowedListingImageUrl } from "@/lib/image-hosts";

const PAGE_SIZE = 12;

type Tab = "ALL" | NewsItemKind;

const TABS: Array<{ id: Tab; label: string }> = [
  { id: "ALL", label: "전체" },
  { id: "NEW", label: "새 매물" },
  { id: "PRICE_DROP", label: "가격 인하" },
  { id: "PRICE_RISE", label: "가격 인상" },
];

const BADGE_LABEL: Record<NewsItemKind, string> = {
  NEW: "새 매물",
  PRICE_DROP: "가격 인하",
  PRICE_RISE: "가격 인상",
};

function NewsCard({ item }: { item: NewsFeedItem }) {
  const [imageFailed, setImageFailed] = useState(false);
  const imageUrl = item.imageUrl?.trim();
  const canRenderImage = isAllowedListingImageUrl(imageUrl) && !imageFailed;
  const rate =
    item.previousPrice !== undefined
      ? priceChangePercent(item.previousPrice, item.currentPrice)
      : undefined;

  return (
    <article className={`news-card news-card--${item.kind.toLocaleLowerCase("en")}`}>
      <a
        className="news-card__image-wrap"
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${item.title} 원문 보기`}
      >
        {canRenderImage && imageUrl ? (
          <Image
            className="news-card__image"
            src={imageUrl}
            alt={`${item.title} 매물 이미지`}
            fill
            sizes="(max-width: 600px) 100vw, (max-width: 1180px) 50vw, 25vw"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span className="news-card__image-empty" role="img" aria-label={`${item.title} 이미지 없음`}>
            <ImageOff size={20} aria-hidden="true" />
            <span>이미지 없음</span>
          </span>
        )}
        <span className={`news-card__badge news-card__badge--${item.kind.toLocaleLowerCase("en")}`}>
          {BADGE_LABEL[item.kind]}
        </span>
        <span className="listing-card__platform">{item.platformName}</span>
      </a>

      <div className="news-card__body">
        {item.kind === "NEW" ? (
          <p className="news-card__price">
            <strong>{formatKRW(item.currentPrice)}</strong>
          </p>
        ) : (
          <p className="news-card__price">
            <span className="news-card__price-old">{formatKRW(item.previousPrice ?? 0)}</span>
            <strong>{formatKRW(item.currentPrice)}</strong>
            {rate !== undefined && (
              <span className={`news-card__rate${rate > 0 ? " news-card__rate--up" : ""}`}>
                {rate > 0 ? "+" : "−"}
                {Math.abs(rate)}%
              </span>
            )}
          </p>
        )}
        <p className="news-card__meta">
          {item.morphName ?? "모프 미분류"} · {formatObservedAt(item.observedAt)}{" "}
          {item.kind === "NEW" ? "처음 확인" : "가격 변경"}
        </p>
        <h3 className="news-card__title">
          <a href={item.url} target="_blank" rel="noopener noreferrer">
            {item.title}
          </a>
        </h3>
        {item.morphSlug && (
          <Link className="news-card__morph-link" href={`/morph/${item.morphSlug}`}>
            {item.morphName} 시세 보기
          </Link>
        )}
        <a
          className="news-card__link"
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          원문 보기 <ExternalLink size={12} aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}

export function NewsFeed({ items }: { items: NewsFeedItem[] }) {
  const [tab, setTab] = useState<Tab>("ALL");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const counts = useMemo(() => {
    const next: Record<Tab, number> = {
      ALL: items.length,
      NEW: 0,
      PRICE_DROP: 0,
      PRICE_RISE: 0,
    };
    for (const item of items) next[item.kind] += 1;
    return next;
  }, [items]);
  const filtered = tab === "ALL" ? items : items.filter((item) => item.kind === tab);
  const visible = filtered.slice(0, visibleCount);
  const hasMore = visible.length < filtered.length;

  function selectTab(nextTab: Tab) {
    setTab(nextTab);
    setVisibleCount(PAGE_SIZE);
  }

  return (
    <section className="news-feed" aria-labelledby="news-feed-title">
      <div className="news-feed__heading">
        <h2 id="news-feed-title">최근 확인된 변동</h2>
      </div>

      <div className="platform-filter" role="group" aria-label="피드 종류 필터">
        {TABS.map(({ id, label }) => (
          <button
            type="button"
            key={id}
            aria-pressed={tab === id}
            onClick={() => selectTab(id)}
          >
            {label} <span>{counts[id]}</span>
          </button>
        ))}
      </div>

      {visible.length > 0 ? (
        <div className="listing-grid listing-grid--catalog news-grid">
          {visible.map((item) => (
            <NewsCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div>
            <h3>{tab === "ALL" ? "최근 48시간 변동 없음" : "해당하는 매물 없음"}</h3>
            <p>수집기가 5분마다 새 매물과 가격을 확인합니다</p>
          </div>
        </div>
      )}

      <div className="all-listings__footer">
        <p>
          <strong>{visible.length}</strong> / {filtered.length}건 표시
        </p>
        {hasMore && (
          <button
            type="button"
            className="load-more-button"
            onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
          >
            더 보기
            <ChevronDown size={16} aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
}
