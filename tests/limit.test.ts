import assert from "node:assert/strict";
import { test } from "node:test";
import { createLimiter } from "../lib/limit.ts";

test("한 주소가 한도를 넘으면 기다릴 시간을 알리고, 1분 뒤 다시 받는다", () => {
  let time = 0;
  const check = createLimiter({ max: 2, now: () => time });
  assert.deepEqual([check("a"), check("a")], [null, null]);
  time = 15_000;
  assert.equal(check("a"), 45);
  assert.equal(check("b"), null);
  time = 60_000;
  assert.equal(check("a"), null);
});
