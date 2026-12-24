import "server-only";
import { unstable_cache } from "next/cache";
import saved from "../data/alleys.json";
import shops from "../data/shops.json";
import { createGenRank, GenRankError, type FailureKind } from "./genrank.ts";
import { createLimiter } from "./limit.ts";
import type { Alley } from "./signs.ts";
import { createCounter, leanOf, wordsOfTrade, type Shops, type WordReport, type WordUse } from "./words.ts";

const genrank = createGenRank({ key: process.env.GENRANK_API_KEY });
const DAY = 86_400;

/** 실패한 호출은 저장되지 않는다. 측정 주가 바뀌면 새로 받는다. */
const latestWeek = unstable_cache(() => genrank.latestWeek(), ["week-v1"], { revalidate: DAY / 4 });
const alleyOfWeek = unstable_cache((name: string, week: string) => genrank.alley(name, week), ["alley-v2"], {
  revalidate: 8 * DAY,
});
const detailOfWeek = unstable_cache((id: string, _week: string) => genrank.signDetail(id), ["sign-v1"], {
  revalidate: 8 * DAY,
});

export const savedAlleys: Alley[] = saved.alleys;
export const savedWeek: string = saved.weekStart;

export const shopsWeek: string = shops.weekStart;
export const countWord = createCounter(shops as unknown as Shops);

const words = saved.alleys.map((alley) => alley.name);
export const wordsIn = (trade: string) => wordsOfTrade(trade, words, countWord);

export type Finding = { report: WordReport; lean: WordUse };
/** 한 업종에 유난히 몰린 말. 많이 모인 차례. */
export const findings: Finding[] = words
  .flatMap((word) => {
    const report = countWord(word);
    const lean = leanOf(report);
    return lean ? [{ report, lean }] : [];
  })
  .sort((a, b) => b.lean.count - a.lean.count);

/** 첫 화면에 보여 줄 발견. 예비 사장이 쉽게 떠올리지만 뜻밖의 업종에 모인 말부터 고른다. */
const SURPRISES = ["하늘", "엔젤", "밝은", "소리"];
export const headline: Finding | undefined =
  SURPRISES.flatMap((word) => findings.find((item) => item.report.word === word) ?? [])[0] ?? findings[0];

/** 페이지마다 다음 차례의 이름을 보여 줘, 모든 이름이 링크로 이어지게 한다. */
export function nextNames(name: string, count = 12): string[] {
  const names = savedAlleys.map((alley) => alley.name);
  const start = names.indexOf(name) + 1;
  return [...names.slice(start), ...names.slice(0, start)].filter((other) => other !== name).slice(0, count);
}

export function findSaved(name: string): Alley | undefined {
  return savedAlleys.find((alley) => alley.name === name);
}

export async function loadAlley(name: string): Promise<Alley> {
  return findSaved(name) ?? alleyOfWeek(name, await latestWeek());
}

export async function loadDetail(id: string) {
  return detailOfWeek(id, await latestWeek());
}

const STATUS: Record<FailureKind, number> = { busy: 429, quota: 429, down: 503, missing: 404, config: 500 };

export function failure(error: unknown): Response {
  const known = error instanceof GenRankError ? error : new GenRankError("down");
  // 종류만 남긴다. 요청 머리글이나 키는 기록하지 않는다.
  console.error("genrank_failure", known.kind, error instanceof GenRankError ? "" : String(error).slice(0, 200));
  return Response.json(
    { error: known.kind === "config" ? "down" : known.kind, retryAfterSeconds: known.retryAfterSeconds },
    { status: STATUS[known.kind], headers: { "Cache-Control": "no-store" } },
  );
}

/** 분당 30회인 GenRank 한도를 한 사람이 다 쓰지 못하게 한다. */
const limiter = createLimiter({ max: 20 });

/** 너무 빠르게 요청한 사람에게 보낼 응답. 받아도 되면 null. 미리 만든 이름에는 쓰지 않는다. */
export function tooFast(request: Request): Response | null {
  const visitor = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const retryAfterSeconds = limiter(visitor);
  if (retryAfterSeconds === null) return null;
  return Response.json(
    { error: "too_fast", retryAfterSeconds },
    { status: 429, headers: { "Cache-Control": "no-store", "Retry-After": String(retryAfterSeconds) } },
  );
}

export const SHARED_CACHE = { "Cache-Control": "public, max-age=0, s-maxage=3600" };
