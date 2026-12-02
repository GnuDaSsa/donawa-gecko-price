import type { Metadata } from "next";

import { NewsFeed } from "@/components/news-feed";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { NEWS_WINDOW_HOURS } from "@/lib/data/news-feed";
import { getNewsFeed } from "@/lib/data/repository";

export const revalidate = 300;

const TITLE = "새 매물과 가격 변동";
const DESCRIPTION =
  "최근 48시간 동안 도나와가 새로 확인한 크레스티드 게코 매물과 가격이 바뀐 매물을 한 번에 봅니다.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/news" },
  openGraph: {
    type: "website",
    title: TITLE,
    description: DESCRIPTION,
    url: "/news",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default async function NewsPage() {
  const feed = await getNewsFeed();
  const changeCount = feed.dropCount + feed.riseCount;

  return (
    <main className="market-app news-page">
      <SiteHeader />

      <div className="news-content page-shell">
        <header className="news-hero">
          <p className="eyebrow">NEW &amp; PRICE CHANGES</p>
          <h1>{TITLE}</h1>
          <p className="news-hero__lead">
            최근 {NEWS_WINDOW_HOURS}시간 동안 도나와가 새로 확인한 매물과, 같은 매물의 가격이
            바뀐 내역입니다.
          </p>

          <dl className="news-stats">
            <div>
              <dt>새 매물</dt>
              <dd>
                {feed.newCount.toLocaleString("ko-KR")}
                <span>건</span>
              </dd>
            </div>
            <div>
              <dt>가격 변동</dt>
              <dd>
                {changeCount.toLocaleString("ko-KR")}
                <span>건</span>
              </dd>
            </div>
            <div>
              <dt>가격 인하</dt>
              <dd>
                {feed.dropCount.toLocaleString("ko-KR")}
                <span>건</span>
              </dd>
            </div>
            <div>
              <dt>가격 인상</dt>
              <dd>
                {feed.riseCount.toLocaleString("ko-KR")}
                <span>건</span>
              </dd>
            </div>
          </dl>
        </header>

        <NewsFeed items={feed.items} />

        <section className="news-method" aria-labelledby="news-method-title">
          <h2 id="news-method-title">집계 기준</h2>
          <ul>
            <li>
              새 매물은 도나와가 그 매물을 처음 수집한 시각을 기준으로 합니다. 판매자가
              실제로 올린 시각과 다를 수 있습니다.
            </li>
            <li>
              가격 변동은 같은 매물의 직전 확인 가격과 지금 공개 호가를 비교합니다.
              품절·삭제된 매물과 9가 반복되는 자리표시 호가는 빼고 계산합니다.
            </li>
            <li>
              매물 확인은 5분마다 돌고, 이 화면은 5분마다 다시 계산됩니다. 판매처가 고친
              가격이 바로 보이지 않을 수 있습니다.
            </li>
          </ul>
        </section>
      </div>

      <SiteFooter />
    </main>
  );
}
