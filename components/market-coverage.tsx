export function MarketCoverage({
  windowDays,
  poolCount,
  totalCount,
  platformCount,
  catalogCount,
}: {
  windowDays: number;
  poolCount: number;
  totalCount: number;
  platformCount: number;
  catalogCount: number;
}) {
  const share = totalCount > 0 ? Math.round((poolCount / totalCount) * 100) : 0;

  return (
    <section className="market-coverage" aria-labelledby="market-coverage-title">
      <h2 className="sr-only" id="market-coverage-title">
        집계 기준
      </h2>
      <dl className="market-coverage__stats">
        <div>
          <dt>최근 {windowDays}일 확인</dt>
          <dd>
            {poolCount.toLocaleString("ko-KR")}
            <span>건</span>
          </dd>
        </div>
        <div>
          <dt>전체 등록</dt>
          <dd>
            {totalCount.toLocaleString("ko-KR")}
            <span>건</span>
          </dd>
        </div>
        <div>
          <dt>수집 분양몰</dt>
          <dd>
            {platformCount}
            <span>곳</span>
          </dd>
        </div>
        <div>
          <dt>모프·키워드</dt>
          <dd>
            {catalogCount}
            <span>종</span>
          </dd>
        </div>
      </dl>
      <p className="market-coverage__note">
        죽은 링크를 걸러내려고 최근 {windowDays}일 안에 판매가 확인된 매물만 호가 계산에
        씁니다. 전체 등록 {totalCount.toLocaleString("ko-KR")}건 가운데{" "}
        {poolCount.toLocaleString("ko-KR")}건({share}%)입니다.
      </p>
    </section>
  );
}
