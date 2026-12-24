import Link from "next/link";
import { genrankHome } from "@/lib/links.ts";
import { weekLabel } from "@/lib/text.ts";

export function SiteFooter({ weekStart }: { weekStart?: string }) {
  return (
    <footer>
      <p>
        출처: <a href={genrankHome}>GenRank.com</a>
        {weekStart && `, ${weekLabel(weekStart)}`}. 최근 4주 동안 AI 답변에 나온 이름 가운데 확인된 간판만 걸었습니다. 품질이나 판매 순위가
        아닙니다.
      </p>
      <nav aria-label="안내">
        <Link href="/words" prefetch={false}>
          이번 주 발견
        </Link>
        <Link href="/names" prefetch={false}>
          이름 모음
        </Link>
        <Link href="/about" prefetch={false}>
          간판을 거는 방법
        </Link>
      </nav>
    </footer>
  );
}
