const INITIALS = ["ㄱ", "ㄱ", "ㄴ", "ㄷ", "ㄷ", "ㄹ", "ㅁ", "ㅂ", "ㅂ", "ㅅ", "ㅅ", "ㅇ", "ㅈ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];

/** 첫소리. 된소리는 예사소리와 함께 묶고, 한글이 아니면 "기타" */
export function initialOf(name: string): string {
  return INITIALS[Math.floor((name.charCodeAt(0) - 0xac00) / 588)] ?? "기타";
}

/** 가나다순으로 늘어놓고 첫소리마다 묶는다. */
export function groupByInitial<T extends { name: string }>(items: T[]): [string, T[]][] {
  const groups = new Map<string, T[]>();
  for (const item of [...items].sort((a, b) => a.name.localeCompare(b.name, "ko"))) {
    const initial = initialOf(item.name);
    groups.set(initial, [...(groups.get(initial) ?? []), item]);
  }
  return [...groups];
}
