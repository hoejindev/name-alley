import Link from "next/link";
import { tradePath } from "@/lib/links.ts";
import { josa, weekLabel } from "@/lib/text.ts";
import { leanOf, TRADE_NAMES, type WordReport } from "@/lib/words.ts";
import { ShopNames } from "./ShopNames";

/** 이 말이 어느 업종의 간판에 모여 있는지, 근거 이름과 함께 알려 준다. */
export function WordStory({ report, trade, weekStart }: { report: WordReport; trade: string; weekStart: string }) {
  const { word, total, uses } = report;
  const lean = leanOf(report);
  const counted = TRADE_NAMES.includes(trade);
  const mine = uses.find((use) => use.trade === trade)?.count ?? 0;
  return (
    <section className="words" id="words" aria-labelledby="words-title">
      <h2 id="words-title">‘{word}’{josa(word, "은", "는")} 어떤 가게의 말일까요</h2>
      <p className="fact">
        {total === 0 ? (
          <>
            {TRADE_NAMES.length}개 업종의 이름을 찾아봤지만 <b>‘{word}’</b>
            {josa(word, "이", "가")} 들어간 곳은 없었어요.
          </>
        ) : lean ? (
          <>
            이름에 ‘{word}’{josa(word, "이", "가")} 들어간 {total}곳 중 <b>{lean.count}곳이 {lean.trade}</b> 간판이에요.
          </>
        ) : (
          <>
            이름에 ‘{word}’{josa(word, "이", "가")} 들어간 {total}곳이 <b>{uses.length}개 업종</b>에 흩어져 있어요. 한 업종에 몰리지 않은 말이에요.
          </>
        )}
        {total > 0 && counted && lean?.trade !== trade && ` ${trade}${josa(trade, "은", "는")} ${mine > 0 ? `${mine}곳이에요.` : "아직 없어요."}`}
      </p>
      {uses.slice(0, 3).map((use) => (
        <div className="use" key={use.trade}>
          <h3>
            <Link href={tradePath(use.trade)} prefetch={false}>
              {use.trade}
            </Link>{" "}
            {use.count}곳
          </h3>
          <ShopNames shops={use.shops} word={word} limit={use === lean ? 8 : 4} />
        </div>
      ))}
      {counted && (
        <p>
          <Link href={tradePath(trade)} prefetch={false}>
            {trade} 이름에 자주 쓰는 말과 아직 없는 말 보기
          </Link>
        </p>
      )}
      <p className="note">
        업종마다 AI 답변에 나온 이름을 200개까지 모아 이름 골목이 직접 셌어요. 지점은 하나로 세고, 이름을 누르면 GenRank.com 원본이 열려요.{" "}
        {weekLabel(weekStart)}
      </p>
    </section>
  );
}
