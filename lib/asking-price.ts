/**
 * 판매자가 실제 호가 대신 입력해 두는 자리표시 금액을 가려낸다.
 *
 * "가격 문의" 대신 9,999,999원·99,999,999원처럼 9만 반복한 7자리 이상 금액을
 * 넣는 매물이 있다. 이 값은 호가 통계(최저·사분위·평균·최고)와 구조화 데이터의
 * 가격에서 빼고, 화면에는 가격 문의로 표시한다. 999,999원처럼 실제 호가로 쓰일 수
 * 있는 짧은 값과 35,000,000원 같은 실제 초고가 개체의 호가는 건드리지 않는다.
 */
const PLACEHOLDER_PRICE = /^9{7,}$/;

export const PLACEHOLDER_PRICE_LABEL = "가격 문의";

export function isPlaceholderPrice(price: number | undefined): boolean {
  return (
    price !== undefined &&
    Number.isFinite(price) &&
    PLACEHOLDER_PRICE.test(String(Math.trunc(price)))
  );
}

/**
 * 호가로 표시하거나 집계할 수 있는 값.
 * 0원 이하와 9 반복 자리표시 값은 판매자가 부른 가격이 아니다.
 */
export function isQuotablePrice(price: number | undefined): price is number {
  return (
    price !== undefined &&
    Number.isFinite(price) &&
    price > 0 &&
    !isPlaceholderPrice(price)
  );
}
