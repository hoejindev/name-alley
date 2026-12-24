import "server-only";
import { unstable_cache } from "next/cache";
import saved from "../data/alleys.json";
import { createGenRank, GenRankError, type FailureKind } from "./genrank.ts";
import type { Alley } from "./signs.ts";

const genrank = createGenRank({ key: process.env.GENRANK_API_KEY });
const DAY = 86_400;

/** 실패한 호출은 저장되지 않는다. 측정 주가 바뀌면 새로 받는다. */
const latestWeek = unstable_cache(() => genrank.latestWeek(), ["week-v1"], { revalidate: DAY / 4 });
const alleyOfWeek = unstable_cache((name: string, week: string) => genrank.alley(name, week), ["alley-v1"], {
  revalidate: 8 * DAY,
});
const detailOfWeek = unstable_cache((id: string, _week: string) => genrank.signDetail(id), ["sign-v1"], {
  revalidate: 8 * DAY,
});

export const savedAlleys: Alley[] = saved.alleys;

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

export const SHARED_CACHE = { "Cache-Control": "public, max-age=0, s-maxage=3600" };
