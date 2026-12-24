/** 받침이 있으면 앞의 조사, 없으면 뒤의 조사를 고른다. */
export function josa(word: string, withFinal: string, withoutFinal: string): string {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  return code >= 0 && code < 11172 && code % 28 > 0 ? withFinal : withoutFinal;
}

/** "으로"와 "로". ㄹ 받침은 "로"를 쓴다. (노을로, 별빛으로) */
export function withRo(word: string): string {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  const final = code >= 0 && code < 11172 ? code % 28 : 0;
  return word + (final > 0 && final !== 8 ? "으로" : "로");
}

/** 간판에 적을 짧은 이름. "온유뷰티 by …"나 "(부산 서면)" 같은 덧붙임을 뺀다. */
export function signText(name: string): string {
  return name.replace(/\s*\([^)]*\)/g, "").replace(/\s+by\s.+$/i, "").trim() || name;
}

export function weekLabel(weekStart: string): string {
  const [year, month, day] = weekStart.split("-").map(Number);
  return `${year}년 ${month}월 ${day}일 측정 주`;
}

export function waitLabel(seconds: number): string {
  if (seconds < 60) return `${seconds}초`;
  if (seconds < 3600) return `${Math.ceil(seconds / 60)}분`;
  if (seconds < 86_400) return `${Math.ceil(seconds / 3600)}시간`;
  return `${Math.ceil(seconds / 86_400)}일`;
}
