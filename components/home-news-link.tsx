import { ArrowRight } from "lucide-react";
import Link from "next/link";

import type { NewsFeedSummary } from "@/lib/data/news-feed";

export function HomeNewsLink({
  summary,
  windowHours,
}: {
  summary: NewsFeedSummary;
  windowHours: number;
}) {
  const changeCount = summary.dropCount + summary.riseCount;
  const facts = [
    summary.newCount > 0 ? `새 매물 ${summary.newCount}건` : "새 매물 없음",
    changeCount > 0 ? `가격 변동 ${changeCount}건` : undefined,
  ].filter((fact): fact is string => fact !== undefined);

  return (
    <section className="home-news-band" aria-labelledby="home-news-title">
      <div className="home-news-band__copy">
        <p className="eyebrow">NEW &amp; PRICE CHANGES</p>
        <h2 id="home-news-title">새로 확인된 매물</h2>
        <p>
          최근 {windowHours}시간 · {facts.join(" · ")}
        </p>
      </div>
      <Link className="home-news-band__cta" href="/news">
        새 매물 모아 보기
        <ArrowRight size={16} aria-hidden="true" />
      </Link>
    </section>
  );
}
