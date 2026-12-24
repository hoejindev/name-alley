import type { Metadata } from "next";
import { AlleyView } from "@/components/AlleyView";
import { countWord, findSaved, headline, nextNames, shopsWeek } from "@/lib/server.ts";
import { preview } from "@/lib/preview.ts";

const FIRST_NAME = "온유";

const title = "이름 골목 | 가게 이름, 간판 맡기기 전에 걸어 보기";
const description = "생각해 둔 가게 이름을 넣으면, AI 답변에 같은 이름으로 나온 가게들의 간판이 골목으로 이어집니다.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/" },
  ...preview(FIRST_NAME, title, description),
};

export default function Home() {
  return <AlleyView name={FIRST_NAME} alley={findSaved(FIRST_NAME) ?? null} examples={nextNames(FIRST_NAME)} words={countWord(FIRST_NAME)} wordsWeek={shopsWeek} finding={headline} />;
}
