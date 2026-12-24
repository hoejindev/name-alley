import assert from "node:assert/strict";
import { test } from "node:test";
import { josa, signText, waitLabel, weekLabel, withRo } from "../lib/text.ts";
import { isSameTrade } from "../lib/trades.ts";

test("받침에 맞는 조사를 붙인다", () => {
  assert.equal(josa("미용실", "은", "는"), "은");
  assert.equal(josa("카페", "은", "는"), "는");
  assert.equal(josa("Cafe", "은", "는"), "는");
  assert.deepEqual(["노을", "별빛", "온유"].map(withRo), ["노을로", "별빛으로", "온유로"]);
});

test("간판 글자, 날짜, 기다릴 시간을 읽기 쉽게 바꾼다", () => {
  assert.equal(signText("온유뷰티 by 베스트스칼프 명동점"), "온유뷰티");
  assert.equal(signText("바다성형외과 (부산 서면)"), "바다성형외과");
  assert.equal(weekLabel("2026-12-20"), "2026년 12월 20일 측정 주");
  assert.deepEqual([40, 90, 7200, 200_000].map(waitLabel), ["40초", "2분", "2시간", "3일"]);
});

test("내 업종과 같은 간판을 가린다", () => {
  assert.ok(isSameTrade("식당", "places-dining"));
  assert.ok(isSameTrade("식당", "places-dining-korean"));
  assert.ok(!isSameTrade("미용실", "services-beauty-nails"));
});
