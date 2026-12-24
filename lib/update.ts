/** 저장해 둔 골목을 새 측정 주로 바꾼다. 하나라도 이상하면 오류를 내고, 부른 쪽은 저장하지 않는다. */
import { GenRankError, PAGE_LIMIT, type createGenRank } from "./genrank.ts";
import type { Alley } from "./signs.ts";
import type { Shops, TradeShops } from "./words.ts";

export type Saved = { weekStart: string; alleys: Alley[] };

type Pace = {
  /** 호출 사이에 쉬는 시간. 분당 30회 한도를 지킨다. */
  gapMs?: number;
  sleep?: (ms: number) => Promise<void>;
  log?: (line: string) => void;
};

type Options = Pace & {
  names: string[];
  saved: Saved;
  genrank: Pick<ReturnType<typeof createGenRank>, "latestWeek" | "alley" | "signDetail">;
};

type ShopOptions = Pace & {
  keys: string[];
  saved: Shops;
  genrank: Pick<ReturnType<typeof createGenRank>, "latestWeek" | "namesOfTrade">;
};

const DETAILS_PER_NAME = 5;
const ATTEMPTS = 3;
const RETRY_SECONDS = 20;
const MAX_WAIT_SECONDS = 120;

const NAMES_PER_TRADE = 200;

/** 긴 작업이 잠깐의 장애로 버려지지 않게 몇 번 더 시도한다. 하루 한도나 키 문제는 바로 멈춘다. */
function createCaller({ gapMs = 2100, sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)) }: Pace) {
  return async function call<T>(send: () => Promise<T>): Promise<T> {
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
}

/** 바뀐 것이 없으면 null */
export async function updateAlleys(options: Options): Promise<Saved | null> {
  const { names, saved, genrank, log = () => {} } = options;

  const call = createCaller(options);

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

/** 업종마다 AI 답변에 나온 이름을 새로 받는다. 바뀐 것이 없으면 null */
export async function updateShops(options: ShopOptions): Promise<Shops | null> {
  const { keys, saved, genrank, log = () => {} } = options;
  const call = createCaller(options);
  const weekStart = await call(() => genrank.latestWeek());
  if (weekStart < saved.weekStart) throw new Error(`측정 주가 거꾸로 갔습니다: ${saved.weekStart} -> ${weekStart}`);

  const known = new Map(saved.trades.map((trade) => [trade.key, trade]));
  if (weekStart === saved.weekStart && keys.every((key) => known.has(key))) return null;

  const trades: TradeShops[] = [];
  for (const key of keys) {
    const { total, shops } = await call(() => genrank.namesOfTrade(key, weekStart, 0));
    for (let offset = PAGE_LIMIT; offset < Math.min(total, NAMES_PER_TRADE); offset += PAGE_LIMIT) {
      shops.push(...(await call(() => genrank.namesOfTrade(key, weekStart, offset))).shops);
    }
    const before = known.get(key)?.shops.length ?? 0;
    if (shops.length === 0 || shops.length < before / 2) throw new Error(`${key} 이름이 크게 줄었습니다: ${before} -> ${shops.length}`);
    trades.push({ key, total, shops });
    log(`${key} ${shops.length}/${total}`);
  }
  return { weekStart, trades };
}
