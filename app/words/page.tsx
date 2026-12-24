import type { Metadata } from "next";
import Link from "next/link";
import { ShopNames } from "@/components/ShopNames";
import { SiteFooter } from "@/components/SiteFooter";
import { alleyPath, tradePath } from "@/lib/links.ts";
import { preview } from "@/lib/preview.ts";
import { findings, headline, shopsWeek } from "@/lib/server.ts";
import { josa } from "@/lib/text.ts";
import { TRADE_NAMES } from "@/lib/words.ts";

const first = headline ? `‘${headline.report.word}’ 간판 ${headline.report.total}곳 중 ${headline.lean.count}곳은 ${headline.lean.trade}` : "말마다 모인 업종";
const title = `${first} | 이름 골목`;
const description = `가게 이름에 쓰는 말마다 먼저 모인 업종이 있어요. ${findings.slice(0, 4).map(({ report, lean }) => `${report.word}${josa(report.word, "은", "는")} ${lean.trade}`).join(", ")}. 근거가 된 이름까지 볼 수 있어요.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/words" },
  ...preview(headline?.report.word ?? "온유", title, description),
};

export default function Words() {
  const sorted = headline ? [headline, ...findings.filter((item) => item !== headline)] : findings;
  return (
    <main>
      <header>
        <Link className="logo" href="/">
          이름 골목
        </Link>
        <h1>말마다 먼저 모인 업종이 있어요.</h1>
        <p>
          AI 답변에 나온 가게 이름을 {TRADE_NAMES.length}개 업종에서 모아, 한 업종에 유난히 몰린 말을 찾았어요. 내 가게 이름에 쓰려던 말이 있나요?
        </p>
      </header>
      <section className="words">
        {sorted.map(({ report, lean }) => (
          <div className="use" key={report.word}>
            <h2>
              <Link href={`${alleyPath(report.word)}#words`} prefetch={false}>
                {report.word}
              </Link>
              {josa(report.word, "은", "는")} {report.total}곳 중 {lean.count}곳이 {lean.trade}
            </h2>
            <ShopNames shops={lean.shops} word={report.word} />
          </div>
        ))}
        <p className="note">
          이름 골목이 직접 센 값이에요. 업종마다 200개까지, 지점은 하나로 셌어요. 네 곳 이상이고 그 말을 쓰는 곳의 40% 이상이 모인 말만 실었어요.
        </p>
      </section>
      <nav className="others" aria-label="업종별로 보기">
        <h2>업종별로 보기</h2>
        <ul>
          {TRADE_NAMES.map((trade) => (
            <li key={trade}>
              <Link href={tradePath(trade)} prefetch={false}>
                {trade}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <SiteFooter weekStart={shopsWeek} />
    </main>
  );
}
