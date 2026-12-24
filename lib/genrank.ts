/** GenRank API v2 호출. 서버와 주간 작업에서만 쓴다. 키는 오류나 기록에 남기지 않는다. */
import type { Shop } from "./words.ts";
import { pickSigns, SEARCH_LIMIT, type Alley, type SearchEntity, type SignDetail } from "./signs.ts";

const BASE = "https://www.genrank.com/api/v2";
const TIMEOUT_MS = 8000;
export const PAGE_LIMIT = 100;
/** 이보다 오래 기다려야 하면 다시 시도하지 않고 사용자에게 알린다. */
const MAX_WAIT_SECONDS = 5;

export type FailureKind = "busy" | "quota" | "down" | "missing" | "config";

export class GenRankError extends Error {
  readonly kind: FailureKind;
  readonly retryAfterSeconds: number | null;
  constructor(kind: FailureKind, retryAfterSeconds: number | null = null) {
    super(`GenRank: ${kind}`);
    this.name = "GenRankError";
    this.kind = kind;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

type Options = {
  key: string | undefined;
  fetch?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
};

async function toError(response: Response): Promise<GenRankError> {
  const header = Number(response.headers.get("retry-after"));
  const wait = header > 0 ? header : null;
  if (response.status === 429) {
    const body = await response.text().catch(() => "");
    return new GenRankError(body.includes("QUOTA_EXCEEDED") ? "quota" : "busy", wait);
  }
  if (response.status === 401 || response.status === 403) return new GenRankError("config");
  if (response.status === 404 || response.status === 410) return new GenRankError("missing");
  return new GenRankError("down", wait);
}

export function createGenRank({ key, fetch: send = fetch, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) }: Options) {
  async function once(path: string): Promise<unknown> {
    if (!key) throw new GenRankError("config");
    let response: Response;
    try {
      response = await send(BASE + path, {
        headers: { Authorization: `Bearer ${key}` },
        signal: AbortSignal.timeout(TIMEOUT_MS),
        cache: "no-store",
      });
      if (response.ok) return await response.json();
    } catch {
      throw new GenRankError("down");
    }
    throw await toError(response);
  }

  async function get(path: string): Promise<any> {
    try {
      return await once(path);
    } catch (error) {
      const wait = error instanceof GenRankError ? error.retryAfterSeconds : null;
      const canRetry = error instanceof GenRankError && (error.kind === "busy" || error.kind === "down");
      if (!canRetry || wait === null || wait > MAX_WAIT_SECONDS) throw error;
      await sleep(wait * 1000);
      return once(path);
    }
  }

  return {
    /** 측정이 끝난 가장 최근 주 */
    async latestWeek(): Promise<string> {
      const { runs } = await get("/runs?language=ko&weeks=3");
      const weeks = (runs as { week_start: string; scope: string; status: string }[])
        .filter((run) => run.scope === "national" && run.status === "completed")
        .map((run) => run.week_start)
        .sort();
      const latest = weeks.at(-1);
      if (!latest) throw new GenRankError("down");
      return latest;
    },

    async alley(name: string, weekStart: string): Promise<Alley> {
      const query = new URLSearchParams({ q: name, language: "ko", limit: String(SEARCH_LIMIT) });
      const entities: SearchEntity[] = (await get(`/entities/search?${query}`)).entities;
      return { name, weekStart, signs: pickSigns(name, entities), hasMore: entities.length >= SEARCH_LIMIT };
    },

    /** 한 업종에서 그 주에 AI 답변에 나온 이름. 한 번에 100개까지 받는다. */
    async namesOfTrade(key: string, week: string, offset: number): Promise<{ total: number; shops: Shop[] }> {
      const query = new URLSearchParams({ language: "ko", week, limit: String(PAGE_LIMIT), offset: String(offset) });
      const { total, rankings } = await get(`/categories/${encodeURIComponent(key)}/rankings?${query}`);
      return { total, shops: (rankings as { name: string; slug: string }[]).map(({ name, slug }) => [name, slug]) };
    },

    /** 가장 많이 나온 질문 하나를 고른다. 최근 언급이 사라졌으면 null. */
    async signDetail(id: string): Promise<SignDetail | null> {
      const { questions } = await get(`/entities/${encodeURIComponent(id)}/overview?language=ko`);
      const list = (questions as { slug: string; text: string; models: { trials: number; mentions: number }[] }[])
        .map((question) => ({
          question: question.text,
          questionSlug: question.slug,
          mentions: question.models.reduce((sum, model) => sum + model.mentions, 0),
          trials: question.models.reduce((sum, model) => sum + model.trials, 0),
        }))
        .filter((question) => question.mentions > 0)
        .sort((a, b) => b.mentions - a.mentions);
      return list[0] ? { ...list[0], questionCount: list.length } : null;
    },
  };
}
