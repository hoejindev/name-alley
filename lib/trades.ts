/** 사용자가 고르는 내 업종과 GenRank 분류를 잇는다. */
export const TRADES = [
  { label: "미용실", category: "services-beauty-hair" },
  { label: "카페", category: "places-cafes" },
  { label: "식당", category: "places-dining" },
  { label: "네일샵", category: "services-beauty-nails" },
  { label: "피부관리샵", category: "services-beauty-skincare" },
  { label: "꽃집", category: "services-events-florists" },
  { label: "필라테스", category: "services-fitness-yoga" },
  { label: "학원", category: "services-education" },
  { label: "한의원", category: "services-health-oriental" },
  { label: "치과", category: "services-health-dental" },
  { label: "동물병원", category: "services-pets-vets" },
  { label: "숙소", category: "places-accommodations" },
  { label: "캠핑장", category: "places-campsites" },
  { label: "공유오피스", category: "places-workspaces" },
] as const;

export type TradeLabel = (typeof TRADES)[number]["label"];

export function isSameTrade(label: TradeLabel, categoryKey: string): boolean {
  const trade = TRADES.find((item) => item.label === label);
  return trade !== undefined && (categoryKey === trade.category || categoryKey.startsWith(`${trade.category}-`));
}
