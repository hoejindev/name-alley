import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { groupByInitial } from "@/lib/initials.ts";
import { alleyPath } from "@/lib/links.ts";
import { boardOf } from "@/lib/look.ts";
import { preview } from "@/lib/preview.ts";
import { savedAlleys, savedWeek } from "@/lib/server.ts";
import { countTrades } from "@/lib/signs.ts";

const title = "가게 이름 모음 | 이름 골목";
const description = `온유, 별빛, 산들 같은 이름 ${savedAlleys.length}개가 어떤 업종의 간판에 이미 걸려 있는지 볼 수 있어요.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/names" },
  ...preview("온유", title, description),
};

export default function Names() {
  return (
    <main>
      <header>
        <Link className="logo" href="/">
          이름 골목
        </Link>
        <h1>골목을 미리 열어 둔 이름 {savedAlleys.length}개</h1>
        <p>이름을 누르면 그 골목으로 갑니다. 숫자는 이름 골목이 직접 센 업종 수예요.</p>
      </header>
      {groupByInitial(savedAlleys).map(([initial, alleys]) => (
        <section className="names" key={initial} aria-label={`${initial}으로 시작하는 이름`}>
          <h2>{initial}</h2>
          <ul>
            {alleys.map((alley) => (
              <li key={alley.name}>
                <Link href={alleyPath(alley.name)} prefetch={false}>
                  <strong>{alley.name}</strong>
                  <span className="chips" aria-hidden="true">
                    {alley.signs.map((sign, index) => (
                      <i key={sign.id} style={{ background: boardOf(sign, index).background }} />
                    ))}
                  </span>
                  <small>{alley.signs.length === 0 ? "빈 골목" : `${countTrades(alley.signs)}개 업종`}</small>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <SiteFooter weekStart={savedWeek} />
    </main>
  );
}
