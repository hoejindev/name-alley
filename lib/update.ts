/** 저장해 둔 골목을 새 측정 주로 바꾼다. 하나라도 이상하면 오류를 내고, 부른 쪽은 저장하지 않는다. */
import { GenRankError, type createGenRank } from "./genrank.ts";
import type { Alley } from "./signs.ts";

export type Saved = { weekStart: string; alleys: Alley[] };

type Options = {
  names: string[];
  saved: Saved;
  genrank: ReturnType<typeof createGenRank>;
  /** 호출 사이에 쉬는 시간. 분당 30회 한도를 지킨다. */
  gapMs?: number;
  sleep?: (ms: number) => Promise<void>;
  log?: (line: string) => void;
};

const DETAILS_PER_NAME = 5;
const ATTEMPTS = 3;
const RETRY_SECONDS = 20;
const MAX_WAIT_SECONDS = 120;

/** 바뀐 것이 없으면 null */
export async function updateAlleys(options: Options): Promise<Saved | null> {
  const { names, saved, genrank, gapMs = 2100, log = () => {} } = options;
  const { sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)) } = options;

  /** 긴 작업이 잠깐의 장애로 버려지지 않게 몇 번 더 시도한다. 하루 한도나 키 문제는 바로 멈춘다. */
  async function call<T>(send: () => Promise<T>): Promise<T> {
    for (let attempt = 1; ; attempt++) {
      await sleep(gapMs);
      try {
        return await send();
      } catch (error) {
        const temporary = error instanceof GenRankError && (error.kind === "busy" || error.kind === "down");
        const wait = temporary ? (error.retryAfterSeconds ?? RETRY_SECONDS) : Infinity;
        if (attempt === ATTEMPTS || wait > MAX_WAIT_SECONDS) throw error;
        await sleep(wait * 1000);
      }
    }
  }

  async function build(name: string, weekStart: string): Promise<Alley> {
    const alley = await call(() => genrank.alley(name, weekStart));
    for (const sign of alley.signs.slice(0, DETAILS_PER_NAME)) {
      sign.detail = await call(() => genrank.signDetail(sign.id)).then(
        (detail) => detail ?? undefined,
        (error) => {
          if (error instanceof GenRankError && error.kind === "missing") return undefined;
          throw error;
        },
      );
    }
    log(`${name} ${alley.signs.length}`);
    return alley;
  }

  const weekStart = await call(() => genrank.latestWeek());
  if (weekStart < saved.weekStart) throw new Error(`측정 주가 거꾸로 갔습니다: ${saved.weekStart} -> ${weekStart}`);

  // 같은 주에 이미 받은 이름은 다시 받지 않는다.
  const known = new Map(saved.alleys.map((alley) => [alley.name, alley]));
  const alleys: Alley[] = [];
  for (const name of names) {
    const before = known.get(name);
    alleys.push(before?.weekStart === weekStart ? before : await build(name, weekStart));
  }

  if (JSON.stringify(alleys) === JSON.stringify(saved.alleys)) return null;
  check(alleys, known);
  return { weekStart, alleys };
}

function check(alleys: Alley[], known: Map<string, Alley>) {
  const empty = alleys.filter((alley) => alley.signs.length === 0).length;
  if (empty > alleys.length / 5) throw new Error(`빈 골목이 너무 많습니다: ${empty}/${alleys.length}`);

  const count = (list: Alley[]) => list.reduce((sum, alley) => sum + alley.signs.length, 0);
  const now = count(alleys.filter((alley) => known.has(alley.name)));
  const before = count(alleys.flatMap((alley) => known.get(alley.name) ?? []));
  if (now < before / 2) throw new Error(`간판이 절반 넘게 줄었습니다: ${before} -> ${now}`);
}
