/** 견주는 이름 후보. 최대 3개이며 사용자 브라우저에만 저장한다. */
import { normalizeName } from "./signs.ts";

export const MAX_CANDIDATES = 3;

/** 저장된 글자를 믿지 않고 다시 확인한다. */
export function parseCandidates(text: string | null): string[] {
  try {
    const list: unknown = JSON.parse(text ?? "[]");
    if (!Array.isArray(list)) return [];
    const names = list.flatMap((item) => (typeof item === "string" ? (normalizeName(item) ?? []) : []));
    return [...new Set(names)].slice(0, MAX_CANDIDATES);
  } catch {
    return [];
  }
}

/** 지금 걷는 골목은 늘 보인다. 후보에 없으면 맨 앞에 둔다. */
export function shownNames(current: string, candidates: string[]): string[] {
  return candidates.includes(current) ? candidates : [current, ...candidates].slice(0, MAX_CANDIDATES);
}

/** 새 이름을 더한다. 자리가 없으면 가장 먼저 넣은 이름을 뺀다. */
export function addCandidate(candidates: string[], name: string): string[] {
  return candidates.includes(name) ? candidates : [...candidates, name].slice(-MAX_CANDIDATES);
}
