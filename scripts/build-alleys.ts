/** data/names.json의 이름마다 골목을 받아 data/alleys.json에 저장한다. 오류가 나면 지난 데이터가 그대로 남는다. */
import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { createGenRank } from "../lib/genrank.ts";
import { updateAlleys } from "../lib/update.ts";

const file = (name: string) => new URL(`../data/${name}`, import.meta.url);
const read = (name: string) => JSON.parse(readFileSync(file(name), "utf8"));

const next = await updateAlleys({
  names: read("names.json"),
  saved: read("alleys.json"),
  genrank: createGenRank({ key: process.env.GENRANK_API_KEY }),
  log: console.log,
});

if (next) {
  writeFileSync(file("alleys.json.tmp"), JSON.stringify(next, null, 1) + "\n");
  renameSync(file("alleys.json.tmp"), file("alleys.json"));
  console.log(`${next.weekStart} 주, ${next.alleys.length}개 저장`);
} else {
  console.log("새 측정이 없습니다.");
}
