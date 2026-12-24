/** data/names.json의 이름마다 골목을 받아 data/alleys.json에 저장한다. 하나라도 이상하면 저장하지 않는다. */
import { readFileSync, writeFileSync } from "node:fs";
import { createGenRank } from "../lib/genrank.ts";
import type { Alley } from "../lib/signs.ts";

const DETAILS_PER_NAME = 5;
const GAP_MS = 2100; // 분당 30회 한도
const file = (name: string) => new URL(`../data/${name}`, import.meta.url);
const pause = () => new Promise((resolve) => setTimeout(resolve, GAP_MS));

const names: string[] = JSON.parse(readFileSync(file("names.json"), "utf8"));
const genrank = createGenRank({ key: process.env.GENRANK_API_KEY });
const weekStart = await genrank.latestWeek();

const alleys: Alley[] = [];
for (const name of names) {
  await pause();
  const alley = await genrank.alley(name, weekStart);
  for (const sign of alley.signs.slice(0, DETAILS_PER_NAME)) {
    await pause();
    sign.detail = (await genrank.signDetail(sign.id)) ?? undefined;
  }
  alleys.push(alley);
  console.log(name, alley.signs.length);
}

const empty = alleys.filter((alley) => alley.signs.length === 0).length;
if (empty > names.length / 5) throw new Error(`빈 골목이 너무 많습니다: ${empty}/${names.length}. 저장하지 않습니다.`);
writeFileSync(file("alleys.json"), JSON.stringify({ weekStart, alleys }, null, 1) + "\n");
console.log(`${weekStart} 주, ${alleys.length}개 저장`);
