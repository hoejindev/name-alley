import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShopNames } from "@/components/ShopNames";
import { SiteFooter } from "@/components/SiteFooter";
import { alleyPath, tradePath } from "@/lib/links.ts";
import { preview } from "@/lib/preview.ts";
import { shopsWeek, wordsIn } from "@/lib/server.ts";
import { josa } from "@/lib/text.ts";
import { TRADE_NAMES } from "@/lib/words.ts";

type Props = { params: Promise<{ trade: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return TRADE_NAMES.map((trade) => ({ trade }));
}

async function readTrade({ params }: Props): Promise<string> {
  const { trade } = await params;
  const name = decodeURIComponent(trade);
  return TRADE_NAMES.includes(name) ? name : notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const trade = await readTrade(props);
  const { worn, unseen } = wordsIn(trade);
  const title = `${trade} 이름에 자주 쓰는 말, 아직 없는 말 | 이름 골목`;
  const description =
    worn.length > 0
      ? `${trade} 이름에는 ${worn.slice(0, 3).map(({ word, use }) => `‘${word}’ ${use.count}곳`).join(", ")}이 보여요. ${unseen.slice(0, 3).join(", ")}처럼 아직 보이지 않는 말도 골라 보세요.`
      : `${trade} 이름에서 아직 보이지 않는 말을 골라 보세요. ${unseen.slice(0, 5).join(", ")} 등.`;
  return { title, description, alternates: { canonical: tradePath(trade) }, ...preview(worn[0]?.word ?? "온유", title, description) };
}

export default async function TradePage(props: Props) {
  const trade = await readTrade(props);
  const { worn, unseen } = wordsIn(trade);
  const looked = worn[0]?.use.looked;
  const next = TRADE_NAMES.indexOf(trade) + 1;
  return (
    <main>
      <header>
        <Link className="logo" href="/">
          이름 골목
        </Link>
        <h1>
          {trade} 간판에 자주 걸린 말, 아직 없는 말
        </h1>
        <p>{trade} 이름을 짓고 있다면, 이미 여러 곳이 쓰는 말과 비어 있는 말을 먼저 보세요.</p>
      </header>
      <section className="words">
        <h2>여러 곳이 쓰는 말</h2>
        {worn.length === 0 && <p className="fact">살펴본 말 가운데 세 곳 이상 쓰는 말은 없었어요. 이름이 제각각인 업종이에요.</p>}
        {worn.map(({ word, use }) => (
          <div className="use" key={word}>
            <h3>
              <Link href={`${alleyPath(word)}#words`} prefetch={false}>
                {word}
              </Link>{" "}
              {use.count}곳
            </h3>
            <ShopNames shops={use.shops} word={word} />
          </div>
        ))}
        {looked && <p className="note">AI 답변에 나온 {trade} 이름 {looked}개에서 셌어요. 지점은 하나로 셉니다.</p>}
      </section>
      <section className="others">
        <h2>아직 보이지 않는 말</h2>
        <p>다른 업종에 몰린 말은 뺐어요. 누르면 그 말이 어디에 걸려 있는지 볼 수 있어요.</p>
        <ul>
          {unseen.slice(0, 24).map((word) => (
            <li key={word}>
              <Link href={alleyPath(word)} prefetch={false}>
                {word}
              </Link>
            </li>
          ))}
        </ul>
        <p className="note">
          써도 되는 이름이라는 뜻은 아니에요. AI 답변에 나오지 않은 {trade}{josa(trade, "이", "가")} 이미 쓰고 있을 수 있어요.
        </p>
      </section>
      <nav className="others" aria-label="다른 업종">
        <h2>다른 업종</h2>
        <ul>
          {[...TRADE_NAMES.slice(next), ...TRADE_NAMES.slice(0, next - 1)].map((other) => (
            <li key={other}>
              <Link href={tradePath(other)} prefetch={false}>
                {other}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <SiteFooter weekStart={shopsWeek} />
    </main>
  );
}
