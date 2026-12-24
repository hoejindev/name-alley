import assert from "node:assert/strict";
import { test } from "node:test";
import { addCandidate, parseCandidates, shownNames } from "../lib/candidates.ts";

test("후보는 3개까지만 두고, 넘치면 먼저 넣은 이름을 뺀다", () => {
  assert.deepEqual(addCandidate(["온유", "별빛"], "산들"), ["온유", "별빛", "산들"]);
  assert.deepEqual(addCandidate(["온유", "별빛", "산들"], "노을"), ["별빛", "산들", "노을"]);
  assert.deepEqual(addCandidate(["온유", "별빛"], "온유"), ["온유", "별빛"]);
});

test("지금 걷는 골목은 늘 보인다", () => {
  assert.deepEqual(shownNames("온유", []), ["온유"]);
  assert.deepEqual(shownNames("별빛", ["온유", "별빛"]), ["온유", "별빛"]);
  assert.deepEqual(shownNames("노을", ["온유", "별빛", "산들"]), ["노을", "온유", "별빛"]);
});

test("저장된 값이 망가졌으면 버린다", () => {
  assert.deepEqual(parseCandidates(null), []);
  assert.deepEqual(parseCandidates("{깨짐"), []);
  assert.deepEqual(parseCandidates('{"a":1}'), []);
  assert.deepEqual(parseCandidates('["온유", 3, "<b>", "온유", "별빛"]'), ["온유", "별빛"]);
});
