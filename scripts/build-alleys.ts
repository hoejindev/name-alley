/** 이름마다 골목을, 업종마다 이름 목록을 받아 data에 저장한다. 오류가 나면 지난 데이터가 그대로 남는다. */
import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { createGenRank } from "../lib/genrank.ts";
import { updateAlleys, updateShops } from "../lib/update.ts";
import { WORD_TRADES } from "../lib/words.ts";

const file = (name: string) => new URL(`../data/${name}`, import.meta.url);
const read = (name: string) => JSON.parse(readFileSync(file(name), "utf8"));

function save(name: string, text: string) {
  writeFileSync(file(`${name}.tmp`), text);
  renameSync(file(`${name}.tmp`), file(name));
}

const genrank = createGenRank({ key: process.env.GENRANK_API_KEY });

const alleys = await updateAlleys({ names: read("names.json"), saved: read("alleys.json"), genrank, log: console.log });
if (alleys) save("alleys.json", JSON.stringify(alleys, null, 1) + "\n");
console.log(alleys ? `${alleys.weekStart} 주, 골목 ${alleys.alleys.length}개 저장` : "새 골목이 없습니다.");

try {
  const shops = await updateShops({ keys: Object.keys(WORD_TRADES), saved: read("shops.json"), genrank, log: console.log });
  // 업종마다 한 줄씩 적어, 무엇이 바뀌었는지 커밋에서 볼 수 있게 한다.
  if (shops) {
    const lines = shops.trades.map((trade) => JSON.stringify(trade)).join(",\n");
    save("shops.json", `{"weekStart":"${shops.weekStart}","trades":[\n${lines}\n]}\n`);
  }
  console.log(shops ? `${shops.weekStart} 주, 업종 ${shops.trades.length}개 저장` : "새 업종 이름이 없습니다.");
} catch (error) {
  // 앞에서 받은 골목은 살린다. 화면에는 이 목록의 측정 주를 따로 적고, 다음 날 다시 받는다.
  console.log(`::warning::업종별 이름을 받지 못했습니다: ${error instanceof Error ? error.message : "알 수 없는 오류"}`);
}
