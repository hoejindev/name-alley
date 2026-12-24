import assert from "node:assert/strict";
import { test } from "node:test";
import { createCounter, isShopName, leanOf, stemOf, wordsOfTrade, type Shops } from "../lib/words.ts";

const shops = (...names: string[]): [string, string][] => names.map((name) => [name, name]);
const data: Shops = {
  weekStart: "2026-12-20",
  trades: [
    { key: "services-care-funeral", total: 3, shops: shops("하늘추모공원", "의왕하늘쉼터", "e하늘") },
    { key: "services-pets-funeral", total: 3, shops: shops("하늘펫정원", "하늘소풍 (창원)", "하늘소풍 부산점") },
    { key: "services-health-dental", total: 3, shops: shops("사랑니치과", "하늘치과", "큰사랑치과") },
    { key: "places-cafes", total: 2, shops: shops("네이버 예약", "숨포레", "포레스트 아웃팅스", "포레스트아웃팅스") },
  ],
};
const count = createCounter(data);

test("같은 업종으로 묶인 분류를 함께 세고 지점은 하나로 센다", () => {
  const report = count("하늘");
  assert.deepEqual(report.uses.map((use) => [use.trade, use.count]), [["장례", 4], ["치과", 1]]);
  assert.equal(report.total, 5);
  assert.equal(leanOf(report)?.trade, "장례");
});

test("글자만 겹친 말과 가게가 아닌 이름은 세지 않는다", () => {
  assert.deepEqual(count("사랑").uses.map((use) => use.shops[0][0]), ["큰사랑치과"]);
  assert.equal(count("네이버").total, 0);
  assert.equal(count("").total, 0);
  assert.ok(isShopName("명동성모안과의원") && !isShopName("대한수면학회"));
});

test("앞의 지역만 다를 때 지점인지 다른 가게인지 가린다", () => {
  assert.equal(stemOf("서울밝은세상안과의원", "밝은"), stemOf("밝은세상안과 부산점", "밝은"));
  assert.notEqual(stemOf("명동성모안과의원", "성모"), stemOf("서초성모안과의원", "성모"));
  assert.equal(count("포레").total, 2);
  assert.notEqual(stemOf("밝은희망안과", "밝은"), stemOf("밝은세상안과", "밝은"));
});

test("적게 모였거나 흩어진 말은 발견이라고 하지 않는다", () => {
  assert.equal(leanOf(count("사랑")), null);
  assert.equal(leanOf(count("없는말")), null);
});

test("업종에서 되풀이되는 말과 보이지 않는 말을 나눈다", () => {
  const { worn, unseen } = wordsOfTrade("장례", ["하늘", "포레"], count);
  assert.deepEqual([worn.map((item) => item.word), unseen], [["하늘"], ["포레"]]);
  assert.deepEqual(wordsOfTrade("카페", ["하늘", "사랑"], count).unseen, ["사랑"]);
});
