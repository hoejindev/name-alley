/**
 * 접속 주소마다 1분에 받을 요청 수를 제한한다.
 * 서버 메모리에만 세므로 서버가 여러 대로 늘면 대마다 따로 센다. 한 사람이 GenRank 한도를 다 쓰는 것을 막는 용도다.
 */
export function createLimiter({ max, windowMs = 60_000, now = Date.now }: { max: number; windowMs?: number; now?: () => number }) {
  const visits = new Map<string, { count: number; resetAt: number }>();

  /** 받을 수 있으면 null, 넘었으면 기다릴 시간(초) */
  return function check(visitor: string): number | null {
    const time = now();
    if (visits.size > 1000) {
      for (const [key, visit] of visits) if (visit.resetAt <= time) visits.delete(key);
    }
    const visit = visits.get(visitor);
    if (!visit || visit.resetAt <= time) {
      visits.set(visitor, { count: 1, resetAt: time + windowMs });
      return null;
    }
    visit.count += 1;
    return visit.count > max ? Math.ceil((visit.resetAt - time) / 1000) : null;
  };
}
