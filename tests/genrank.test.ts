import assert from "node:assert/strict";
import { test } from "node:test";
import { createGenRank, GenRankError } from "../lib/genrank.ts";

function setup(replies: (() => Response)[]) {
  const waits: number[] = [];
  let calls = 0;
  const api = createGenRank({
    key: "test-key",
    fetch: (async () => replies[calls++]()) as typeof fetch,
    sleep: async (ms) => void waits.push(ms),
  });
  return { api, waits, calls: () => calls };
}
const json = (body: unknown, status = 200, headers = {}) => () => Response.json(body, { status, headers });
const kind = (expected: string) => (error: unknown) =>
  error instanceof GenRankError && error.kind === expected && !String(error.stack).includes("test-key");

test("잠깐 막히면 한 번 기다렸다가 다시 부른다", async () => {
  const t = setup([json({ error: { code: "RATE_LIMITED" } }, 429, { "Retry-After": "2" }), json({ entities: [] })]);
  assert.deepEqual((await t.api.alley("온유", "2026-12-20")).signs, []);
  assert.deepEqual(t.waits, [2000]);
});

test("오래 기다려야 하면 다시 부르지 않고 시간을 알린다", async () => {
  const t = setup([json({ error: { code: "RATE_LIMITED" } }, 429, { "Retry-After": "40" })]);
  await assert.rejects(t.api.alley("온유", "w"), (e) => kind("busy")(e) && (e as GenRankError).retryAfterSeconds === 40);
  assert.equal(t.calls(), 1);
});

test("한도 초과, 장애, 키 오류, 연결 실패를 구분한다", async () => {
  await assert.rejects(setup([json({ error: { code: "QUOTA_EXCEEDED" } }, 429, { "Retry-After": "3" })]).api.latestWeek(), kind("quota"));
  await assert.rejects(setup([json({}, 503)]).api.latestWeek(), kind("down"));
  await assert.rejects(setup([json({}, 401)]).api.latestWeek(), kind("config"));
  await assert.rejects(setup([() => { throw new Error("test-key"); }]).api.latestWeek(), kind("down"));
  await assert.rejects(createGenRank({ key: undefined }).latestWeek(), kind("config"));
});

test("끝난 전국 측정 중 가장 최근 주를 고른다", async () => {
  const run = (week_start: string, status = "completed", scope = "national") => ({ week_start, status, scope });
  const t = setup([json({ runs: [run("2026-12-27", "running"), run("2026-12-13"), run("2026-12-20"), run("2026-12-27", "completed", "region")] })]);
  assert.equal(await t.api.latestWeek(), "2026-12-20");
});

test("가장 많이 나온 질문을 고르고 AI별 횟수를 더한다", async () => {
  const q = (slug: string, ...m: number[]) => ({ slug, text: slug, models: m.map((mentions) => ({ mentions, trials: 4 })) });
  const t = setup([json({ questions: [q("a", 1, 0), q("b", 1, 2), q("c", 0, 0)] })]);
  assert.deepEqual(await t.api.signDetail("x"), { question: "b", questionSlug: "b", mentions: 3, trials: 8, questionCount: 2 });
});
