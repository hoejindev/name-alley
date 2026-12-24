import assert from "node:assert/strict";
import { test } from "node:test";
import { countFitting, shopSize, variedFirst } from "../lib/look.ts";

test("그림에는 온전히 들어가는 간판만 건다", () => {
  assert.equal(countFitting([200, 200, 200], 450), 2);
  assert.equal(countFitting([200, 200], 400), 2);
  assert.equal(countFitting([500], 400), 0);
  assert.equal(countFitting([], 400), 0);
});

test("띄어쓰기 없는 긴 이름은 건물을 넓힌다", () => {
  assert.ok(shopSize("온유성형외과").width >= 6 * 25 + 18);
  assert.ok(shopSize("가나다라마바사아자차카타").width >= 12 * 22 + 18);
});

test("그림에는 서로 다른 업종을 먼저 건다", () => {
  const sign = (id: string, categoryKey: string) => ({ id, slug: id, name: id, categoryKey, categoryName: categoryKey });
  const order = variedFirst([sign("1", "a"), sign("2", "a"), sign("3", "b"), sign("4", "c")]).map((item) => item.id);
  assert.deepEqual(order, ["1", "3", "4", "2"]);
});
