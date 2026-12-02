/**
 * next/image가 원격 이미지를 그릴 수 있는 호스트 목록.
 * next.config.ts와 화면 코드가 같은 목록을 봐야, 설정에 없는 호스트의 이미지가
 * 페이지 렌더링을 통째로 깨뜨리는 일을 막을 수 있다.
 */
export const listingImageHosts = [
  "api.feedle.me",
  "img.kiwow.kr",
  "contents.sixshop.com",
  "images.mybreeders.com",
  "newrunreptile.co.kr",
  "cafeptthumb-phinf.pstatic.net",
  "xn--9m1b023b.com",
  "myage.co.kr",
  "thebreeders.cafe24.com",
  "xn--699at5i1sh8pu9yi.com",
  "thejurassic.co.kr",
  "thesafari.kr",
  "www.thebestfarm.kr",
  "ecimg.cafe24img.com",
  "thereptile.co.kr",
  "gjwnddnjs123.cafe24.com",
  "themonster.co.kr",
  "thedragon1.cafe24.com",
  "newrunwild.co.kr",
  "frienzoo.com",
  "tarancenter.com",
  "cdn.imweb.me",
] as const;

export function isAllowedListingImageUrl(value: string | undefined): boolean {
  if (!value) return false;

  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      (listingImageHosts as readonly string[]).includes(url.hostname)
    );
  } catch {
    return false;
  }
}
