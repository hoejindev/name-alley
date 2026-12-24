/** GenRank 이름 검색 결과에서 골목에 걸 간판만 고른다. */

export type SearchEntity = {
  id: string;
  slug: string;
  name: string;
  type: string | null;
  categories: { key: string; name_ko: string }[];
  score_summary: { mentions_4w: number } | null;
};

export type Sign = {
  id: string;
  slug: string;
  name: string;
  categoryKey: string;
  categoryName: string;
  detail?: SignDetail;
};

/** 간판을 눌렀을 때 보여 주는, 그 이름이 나온 질문 하나 */
export type SignDetail = {
  question: string;
  questionSlug: string;
  mentions: number;
  trials: number;
  questionCount: number;
};

export type Alley = {
  name: string;
  weekStart: string;
  signs: Sign[];
  /** 검색 결과가 꽉 차서 간판이 더 있을 수 있음 */
  hasMore: boolean;
};

export const SEARCH_LIMIT = 20;

/** 업체가 들어 있는 분류. 제품, 앱, 작품, 인물 분류는 빠진다. */
const SHOP_CATEGORIES = ["services-", "places-"];

/** places- 안에서도 가게가 아니라 장소나 지역인 분류 */
const LANDMARK_CATEGORIES = ["places-travel", "places-cities", "places-cultural", "places-shopping", "places-realestate"];

/** 업체 분류에 섞여 들어올 수 있는, 업체가 아닌 종류 */
const NOT_A_SHOP = /\b(app|software|person|product|book|film|movie|song|game|character)\b/i;

/** 공백을 지운 2~10자의 한글, 영문, 숫자만 받는다. 아니면 null. */
export function normalizeName(input: string): string | null {
  const name = input.normalize("NFC").replace(/\s+/g, "");
  return /^[가-힣A-Za-z0-9]{2,10}$/.test(name) ? name : null;
}

const compact = (text: string) => text.normalize("NFC").replace(/\s+/g, "").toLowerCase();

export function pickSigns(name: string, entities: SearchEntity[]): Sign[] {
  const prefix = compact(name);
  return entities.flatMap((entity) => {
    const category = entity.categories[0];
    const isSign =
      category !== undefined &&
      compact(entity.name).startsWith(prefix) &&
      (entity.score_summary?.mentions_4w ?? 0) > 0 &&
      SHOP_CATEGORIES.some((key) => category.key.startsWith(key)) &&
      !LANDMARK_CATEGORIES.some((key) => category.key.startsWith(key)) &&
      !NOT_A_SHOP.test(entity.type ?? "");
    if (!isSign) return [];
    return [
      { id: entity.id, slug: entity.slug, name: entity.name, categoryKey: category.key, categoryName: category.name_ko },
    ];
  });
}

/** 이 서비스가 직접 세는 값이다. GenRank의 값이 아니다. */
export function countTrades(signs: Sign[]): number {
  return new Set(signs.map((sign) => sign.categoryKey)).size;
}
