import Link from "next/link";
import { alleyPath } from "@/lib/links.ts";
import { josa } from "@/lib/text.ts";
import type { WordReport, WordUse } from "@/lib/words.ts";

/** 첫 화면에서 이번 주 발견 하나를 알린다. */
export function FindingStrip({ finding: { report, lean } }: { finding: { report: WordReport; lean: WordUse } }) {
  return (
    <aside className="strip" aria-label="이번 주 발견">
      <p>
        이름에 <b>‘{report.word}’</b>
        {josa(report.word, "이", "가")} 들어간 {report.total}곳 중 <b>{lean.count}곳이 {lean.trade}</b> 간판이에요.
      </p>
      <Link href={`${alleyPath(report.word)}#words`} prefetch={false}>
        어떤 곳인지 보기
      </Link>
      <Link href="/words" prefetch={false}>
        다른 발견
      </Link>
    </aside>
  );
}
