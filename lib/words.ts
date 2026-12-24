/** 업종마다 어떤 말이 가게 이름에 되풀이되는지 센다. GenRank의 값이 아니라 이 서비스가 직접 세는 값이다. */

/** [이름, GenRank 주소 조각] */
export type Shop = [name: string, slug: string];
export type TradeShops = { key: string; total: number; shops: Shop[] };
export type Shops = { weekStart: string; trades: TradeShops[] };

/** 한 업종에서 그 말을 쓰는 서로 다른 가게들 */
export type WordUse = { trade: string; count: number; looked: number; shops: Shop[] };
export type WordReport = { word: string; total: number; uses: WordUse[] };

/** 이름을 세어 보는 업종. 같은 이름으로 묶인 분류는 한 업종으로 센다. */
export const WORD_TRADES: Record<string, string> = {
  "services-care-funeral": "장례",
  "services-pets-funeral": "장례",
  "services-health-ophthalmology": "안과",
  "places-cafes": "카페",
  "services-beauty-hair": "미용실",
  "services-beauty-nails": "네일샵",
  "services-events-florists": "꽃집",
  "services-beauty-skincare": "피부관리샵",
  "services-fitness-yoga": "필라테스",
  "services-fitness-pt": "PT 스튜디오",
  "services-fitness-martial-arts": "무술 도장",
  "services-beauty-lashes": "속눈썹",
  "services-beauty-spa": "마사지",
  "services-health-mental": "심리상담",
  "services-health-dental": "치과",
  "services-health-oriental": "한의원",
  "services-health-dermatology": "피부과",
  "services-health-ent": "이비인후과",
  "services-health-pediatrics": "소아과",
  "services-health-obgyn": "산부인과",
  "services-care-senior": "요양과 간병",
  "services-care-homecare": "요양과 간병",
  "services-care-postpartum": "산후조리원",
  "services-care-childcare": "유치원",
  "services-pets-vets": "동물병원",
  "services-pets-grooming": "반려동물 미용",
  "places-campsites": "캠핑장",
  "places-study-cafes": "스터디카페",
  "services-events-photography": "사진관",
  "services-education-math": "수학학원",
  "services-education-english": "영어학원",
  "services-education-music": "음악학원",
  "services-education-art": "미술학원",
  "services-home-cleaning": "청소업체",
  "services-home-hvac": "에어컨 설치",
  "services-home-landscaping": "조경",
  "services-logistics-moving": "이삿짐센터",
};
export const TRADE_NAMES = [...new Set(Object.values(WORD_TRADES))];

/** 답변에 함께 나오지만 가게가 아닌 이름 */
const NOT_A_SHOP = /(앱$|협회|학회|공단|네이버|카카오|인스타그램|유튜브|정보시스템|사업$|찾기|보건소|누리집|홈페이지|서비스 신청|^삼성전자|^LG|^e하늘|^서울시 |^경기도 )/;
export const isShopName = (name: string) => !NOT_A_SHOP.test(name.trim());

/** 글자만 겹치고 뜻이 다른 말. 세기 전에 지운다. */
const LOOKALIKES: Record<string, string[]> = {
  사랑: ["사랑니"],
  소리: ["몬테소리"],
  자연: ["자연휴양림", "자연분만", "자연임신"],
  마음: ["마음건강지원"],
  이음: ["어린이음", "마이음"],
  하늘: ["하늘도시"],
};

/** 이름 앞에 붙는 지역. 이것만 다르면 같은 가게의 지점일 수 있다. */
const REGION =
  /^(서울|부산|대구|인천|광주|대전|울산|세종|경기|제주|강남|서초|송파|강동|강서|강북|마포|종로|명동|홍대|신촌|잠실|분당|판교|일산|수원|용인|안양|평촌|부천|천안|청주|전주|창원|김포|파주|동탄|평택|목동|압구정|청담)/;

/** 업종을 뜻하는 말. 여기서부터 뒤는 가게를 구별하는 데 쓰지 않는다. */
const KIND =
  /(어린이병원|한방병원|요양|동물|한의원|치과|안과|의원|병원|피부과|이비인후과|산부인과|여성의원|비뇨|정신|소아|심리|상담|클리닉|의료|메디컬|센터|장례|추모|공원|상조|재가|방문|간병|케어|조리원|산후|유치원|어린이집|학원|음악|미술|수학|영어|어학|교습|아카데미|스튜디오|사진|필라테스|요가|피트니스|체육관|복싱|태권도|플라워|카페|커피|베이커리|로스터|글램핑|캠핑|카라반|네일|헤어|미용|살롱|뷰티|스파|마사지|에스테틱|스킨|조경|익스프레스|청소|클린|에어컨|설비|독서실|스터디).*/;

const plain = (text: string) => text.normalize("NFC").replace(/\([^)]*\)/g, "").trim().toLowerCase();

/** 지점만 다른 가게를 하나로 묶기 위한 이름의 줄기 */
export function stemOf(name: string, word: string): string {
  const text = plain(name);
  const token = text.split(/\s+/).find((part) => part.includes(word)) ?? text.replace(/\s+/g, "");
  const at = token.indexOf(word);
  const head = token.slice(0, at);
  const tail = token.slice(at + word.length).replace(KIND, "");
  // "서울밝은세상안과"와 "밝은세상안과"는 같은 가게로, "명동성모안과"와 "서초성모안과"는 다른 가게로 본다.
  return (tail.length >= 2 ? head.replace(REGION, "") : head) + word + tail;
}

/** "포레스트 아웃팅스"와 "포레스트아웃팅스"처럼 한쪽이 다른 쪽으로 시작하면 같은 가게로 본다. */
function isSameStem(a: string, b: string, word: string): boolean {
  if (a === b) return true;
  const [short, long] = a.length < b.length ? [a, b] : [b, a];
  return short.length - short.indexOf(word) >= word.length + 2 && long.startsWith(short);
}

type Ready = { shop: Shop; text: string };
export type Counter = (word: string) => WordReport;

/** 이름을 한 번만 다듬어 두고, 말마다 업종별로 서로 다른 가게를 센다. */
export function createCounter(data: Shops): Counter {
  const trades = TRADE_NAMES.map((trade) => {
    const slugs = new Set<string>();
    const list: Ready[] = [];
    for (const group of data.trades) {
      if (WORD_TRADES[group.key] !== trade) continue;
      for (const shop of group.shops) {
        if (slugs.has(shop[1]) || !isShopName(shop[0])) continue;
        slugs.add(shop[1]);
        list.push({ shop, text: plain(shop[0]).replace(/\s+/g, "") });
      }
    }
    return { trade, list };
  }).filter(({ list }) => list.length > 0);

  const done = new Map<string, WordReport>();
  return (input) => {
    const word = plain(input).replace(/\s+/g, "");
    const known = done.get(word);
    if (known) return known;
    const everywhere = new Set<string>();
    const uses = trades
      .map(({ trade, list }) => {
        const stems: string[] = [];
        const shops = list.filter(({ shop, text }) => {
          const cleaned = (LOOKALIKES[word] ?? []).reduce((rest, other) => rest.replaceAll(other, " "), text);
          if (!word || !cleaned.includes(word)) return false;
          const stem = stemOf(shop[0], word);
          if (stems.some((other) => isSameStem(other, stem, word))) return false;
          stems.push(stem);
          everywhere.add(shop[1]);
          return true;
        });
        return { trade, count: shops.length, looked: list.length, shops: shops.map(({ shop }) => shop) };
      })
      .filter((use) => use.count > 0)
      .sort((a, b) => b.count - a.count);
    const report = { word: input, total: everywhere.size, uses };
    if (done.size < 2000) done.set(word, report);
    return report;
  };
}

/** 한 업종에 유난히 몰린 말이면 그 업종. 네 곳 이상이고, 그 말을 쓰는 가게의 40% 이상이어야 한다. */
export function leanOf({ total, uses }: WordReport): WordUse | null {
  const first = uses[0];
  return first && first.count >= 4 && first.count / total >= 0.4 ? first : null;
}

/** 한 업종에서 되풀이되는 말과, 아직 보이지 않는 말. 다른 업종에 몰린 말은 권하는 것처럼 보이지 않게 뺀다. */
export function wordsOfTrade(trade: string, words: string[], count: Counter): { worn: { word: string; use: WordUse }[]; unseen: string[] } {
  const found = words.map((word) => ({ word, use: count(word).uses.find((use) => use.trade === trade) }));
  return {
    worn: found
      .flatMap(({ word, use }) => (use && use.count >= 3 ? [{ word, use }] : []))
      .sort((a, b) => b.use.count - a.use.count),
    unseen: found.filter(({ word, use }) => !use && !leanOf(count(word))).map(({ word }) => word),
  };
}
