import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AlleyView } from "@/components/AlleyView";
import { findSaved, savedAlleys } from "@/lib/server.ts";
import { countTrades, normalizeName } from "@/lib/signs.ts";
import { preview } from "@/lib/preview.ts";
import { withRo } from "@/lib/text.ts";

type Props = { params: Promise<{ name: string }> };

export function generateStaticParams() {
  return savedAlleys.map((alley) => ({ name: alley.name }));
}

async function readName({ params }: Props): Promise<string> {
  const { name } = await params;
  let decoded = name;
  try {
    decoded = decodeURIComponent(name);
  } catch {
    notFound();
  }
  return normalizeName(decoded) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const name = await readName(props);
  const alley = findSaved(name);
  const title = `${name} 골목 | 이름 골목`;
  const description = alley
      ? `${withRo(name)} 시작하는 가게 이름이 AI 답변에서 ${countTrades(alley.signs)}개 업종에 나왔습니다. 간판을 맡기기 전에 골목을 걸어 보세요.`
      : `${withRo(name)} 시작하는 가게 이름이 AI 답변에 나왔는지 골목에서 확인해 보세요.`;
  return {
    title,
    description,
    ...preview(name, title, description),
    // 직접 넣은 이름의 페이지가 검색에 쌓이지 않게 한다.
    robots: alley ? undefined : { index: false },
  };
}

export default async function AlleyPage(props: Props) {
  const name = await readName(props);
  return <AlleyView key={name} name={name} alley={findSaved(name) ?? null} examples={savedAlleys.map((alley) => alley.name)} />;
}
