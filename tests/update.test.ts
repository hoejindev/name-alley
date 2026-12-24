import assert from "node:assert/strict";
import { test } from "node:test";
import { GenRankError } from "../lib/genrank.ts";
import type { Alley, Sign } from "../lib/signs.ts";
import { updateAlleys, updateShops, type Saved } from "../lib/update.ts";

const signs = (count: number): Sign[] =>
  Array.from({ length: count }, (_, i) => ({ id: `s${i}`, slug: `s${i}`, name: `가게${i}`, categoryKey: "services-hair", categoryName: "미용실" }));
const alley = (name: string, weekStart: string, count = 3): Alley => ({ name, weekStart, signs: signs(count), hasMore: false });
const saved: Saved = { weekStart: "2026-12-20", alleys: [alley("온유", "2026-12-20"), alley("별빛", "2026-12-20")] };
const detail = { question: "질문", questionSlug: "q", mentions: 1, trials: 3, questionCount: 1 };

function run(names: string[], api: Partial<Record<"latestWeek" | "alley" | "signDetail", (...args: any[]) => Promise<any>>>) {
  const calls: string[] = [];
  const genrank = {
    latestWeek: async () => "2026-12-27",
    alley: async (name: string, week: string) => (calls.push(name), alley(name, week)),
    signDetail: async () => detail,
    ...api,
  };
  return { calls, result: updateAlleys({ names, saved, genrank, sleep: async () => {} }) };
}

test("새 주가 되면 모든 이름을 다시 받는다", async () => {
  const { calls, result } = run(["온유", "별빛"], {});
  const next = await result;
  assert.deepEqual(calls, ["온유", "별빛"]);
  assert.equal(next?.weekStart, "2026-12-27");
  assert.ok(next?.alleys.every((item) => item.weekStart === "2026-12-27" && item.signs[0].detail));
});

test("새 측정이 없으면 받지 않고, 늘어난 이름만 받는다", async () => {
  const latestWeek = async () => "2026-12-20";
  const same = run(["온유", "별빛"], { latestWeek });
  assert.equal(await same.result, null);
  assert.deepEqual(same.calls, []);
  const added = run(["온유", "별빛", "산들"], { latestWeek });
  assert.equal((await added.result)?.alleys.length, 3);
  assert.deepEqual(added.calls, ["산들"]);
});

test("비었거나 크게 줄어든 응답은 거절한다", async () => {
  await assert.rejects(run(["온유", "별빛"], { alley: async (n, w) => alley(n, w, 0) }).result, /빈 골목/);
  await assert.rejects(run(["온유", "별빛"], { alley: async (n, w) => alley(n, w, 1) }).result, /절반/);
  await assert.rejects(run(["온유"], { latestWeek: async () => "2026-12-13" }).result, /거꾸로/);
});

test("잠깐의 장애는 다시 시도하고 한도 초과는 바로 멈춘다", async () => {
  let failed = 0;
  const flaky = run(["온유"], {
    alley: async (n, w) => {
      if (failed++ < 2) throw new GenRankError("down");
      return alley(n, w);
    },
  });
  assert.equal((await flaky.result)?.alleys.length, 1);
  let tried = 0;
  const quota = run(["온유"], { alley: async () => { tried++; throw new GenRankError("quota", 60); } });
  await assert.rejects(quota.result, GenRankError);
  assert.equal(tried, 1);
});

test("사라진 간판의 질문은 비워 두고 계속한다", async () => {
  const next = await run(["온유"], { signDetail: async () => { throw new GenRankError("missing"); } }).result;
  assert.equal(next?.alleys[0].signs[0].detail, undefined);
});

test("업종 이름은 새 주에 200개까지 받고, 크게 줄면 거절한다", async () => {
  const saved = { weekStart: "2026-12-20", trades: [{ key: "a", total: 100, shops: Array.from({ length: 100 }, (_, i): [string, string] => [`가게${i}`, `s${i}`]) }] };
  const run = (week: string, size: number, keys = ["a"]) => {
    const offsets: number[] = [];
    const genrank = {
      latestWeek: async () => week,
      namesOfTrade: async (_key: string, _week: string, offset: number) => {
        offsets.push(offset);
        return { total: 517, shops: Array.from({ length: size }, (_, i): [string, string] => [`${offset + i}`, `${offset + i}`]) };
      },
    };
    return { offsets, result: updateShops({ keys, saved, genrank, sleep: async () => {} }) };
  };
  assert.equal(await run("2026-12-20", 100).result, null);
  const next = run("2026-12-27", 100);
  assert.equal((await next.result)?.trades[0].shops.length, 200);
  assert.deepEqual(next.offsets, [0, 100]);
  assert.equal((await run("2026-12-20", 100, ["a", "b"]).result)?.trades.length, 2);
  await assert.rejects(run("2026-12-27", 10).result, /크게 줄었습니다/);
});
