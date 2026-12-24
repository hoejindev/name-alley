import assert from "node:assert/strict";
import { test } from "node:test";
import { groupByInitial, initialOf } from "../lib/initials.ts";

test("첫소리를 찾고 된소리는 함께 묶는다", () => {
  assert.deepEqual(["가온", "꽃담", "온유", "하늘", "힘찬", "Cafe"].map(initialOf), ["ㄱ", "ㄱ", "ㅇ", "ㅎ", "ㅎ", "기타"]);
});

test("이름을 가나다순으로 묶는다", () => {
  const groups = groupByInitial([{ name: "온유" }, { name: "나무" }, { name: "아늑" }]);
  assert.deepEqual(groups, [["ㄴ", [{ name: "나무" }]], ["ㅇ", [{ name: "아늑" }, { name: "온유" }]]]);
});
