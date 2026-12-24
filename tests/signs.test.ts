import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { countTrades, normalizeName, pickSigns, type SearchEntity } from "../lib/signs.ts";

const load = (file: string): SearchEntity[] =>
  JSON.parse(readFileSync(new URL(`./fixtures/search-${file}.json`, import.meta.url), "utf8")).entities;

const entity = (over: Partial<SearchEntity>): SearchEntity => ({
  id: "1",
  slug: "s",
  name: "온유상점",
  type: "retailer",
  categories: [{ key: "services-beauty", name_ko: "뷰티" }],
  score_summary: { mentions_4w: 1 },
  ...over,
});

test("저장한 실제 응답에서 업체만 남는다", () => {
  const onyu = pickSigns("온유", load("onyu"));
  assert.equal(onyu.length, 9);
  assert.equal(countTrades(onyu), 9);
  assert.equal(pickSigns("별빛", load("byeolbit")).length, 4);
  assert.equal(pickSigns("산들", load("sandeul")).length, 4);
  assert.equal(pickSigns("달빛상회", load("dalbit")).length, 0);
});

test("앱, 가수, 소주는 빠진다", () => {
  const names = [...pickSigns("온유", load("onyu")), ...pickSigns("별빛", load("byeolbit"))].map((sign) => sign.name);
  for (const name of ["온유 (등산 앱)", "온유 (인물)", "별빛 청하"]) assert.ok(!names.includes(name), name);
});

test("앞부분이 같고, 최근 언급이 있고, 업체인 것만 고른다", () => {
  assert.equal(pickSigns("온유", [entity({})]).length, 1);
  assert.equal(pickSigns("온유", [entity({ name: "온 유 상점" })]).length, 1);
  assert.equal(pickSigns("온유", [entity({ name: "새온유상점" })]).length, 0);
  assert.equal(pickSigns("온유", [entity({ score_summary: { mentions_4w: 0 } })]).length, 0);
  assert.equal(pickSigns("온유", [entity({ score_summary: null })]).length, 0);
  assert.equal(pickSigns("온유", [entity({ categories: [] })]).length, 0);
  assert.equal(pickSigns("온유", [entity({ type: "mobile app" })]).length, 0);
  const beach = [{ key: "places-travel-beaches", name_ko: "해변" }];
  assert.equal(pickSigns("온유", [entity({ categories: beach })]).length, 0);
});

test("이름은 공백을 빼고 2~10자만 받는다", () => {
  assert.equal(normalizeName(" 온 유 "), "온유");
  assert.equal(normalizeName("온유".normalize("NFD")), "온유");
  for (const bad of ["", "온", "가나다라마바사아자차카", "<온유>", "온유/../"]) assert.equal(normalizeName(bad), null, bad);
});

test("금융 상품, 공원, 누리집은 간판이 되지 않는다", () => {
  const of = (key: string, name = "온유상점") => pickSigns("온유", [entity({ name, categories: [{ key, name_ko: "" }] })]).length;
  assert.equal(of("services-financial-creditcards"), 0);
  assert.equal(of("services-financial-loans"), 0);
  assert.equal(of("places-sports"), 0);
  assert.equal(of("services-health-pediatrics", "온유병원 누리집"), 0);
  assert.equal(of("services-health-pediatrics", "온유병원"), 1);
});

test("덧붙임만 다른 같은 업종의 이름은 한 번만 건다", () => {
  const names = (list: Partial<SearchEntity>[]) => pickSigns("온유", list.map(entity)).map((sign) => sign.name);
  assert.deepEqual(names([{ name: "온유학원" }, { name: "온유학원 (Onyu)" }, { name: "온유학원 강남점" }]), ["온유학원", "온유학원 강남점"]);
  assert.equal(names([{ name: "온유" }, { name: "온유", categories: [{ key: "places-cafes", name_ko: "카페" }] }]).length, 2);
});
