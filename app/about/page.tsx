import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { genrankHome, REPOSITORY } from "@/lib/links.ts";
import { preview } from "@/lib/preview.ts";
import { savedWeek } from "@/lib/server.ts";
import { TRADE_NAMES } from "@/lib/words.ts";

const title = "간판을 거는 방법 | 이름 골목";
const description = "이름 골목이 어떤 데이터로 간판을 걸고, 무엇을 세고, 무엇은 알 수 없는지 적었습니다.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/about" },
  ...preview("온유", title, description),
};

export default function About() {
  return (
    <main>
      <header>
        <Link className="logo" href="/">
          이름 골목
        </Link>
        <h1>간판은 이렇게 겁니다.</h1>
        <p>이름 골목은 가게 이름을 정하는 분이 간판을 맡기기 전에, 같은 이름의 가게를 미리 만나 보는 곳이에요.</p>
      </header>
      <section className="prose">
        <h2>간판이 되는 이름</h2>
        <p>
          <a href={genrankHome}>GenRank.com</a>은 AI에게 매주 같은 질문을 던지고, 답변에 어떤 이름이 나오는지 기록합니다. 이름 골목은 그 기록에서
          다음에 모두 맞는 이름만 간판으로 겁니다.
        </p>
        <ul>
          <li>넣은 이름으로 시작해요. “온유”를 넣으면 온유약국은 걸리고, 새온유약국은 걸리지 않아요.</li>
          <li>최근 4주 동안 AI 답변에 한 번 이상 나왔어요.</li>
          <li>가게나 업체로 분류돼 있어요. 앱, 책, 사람, 관광지, 금융 상품은 뺐고, 같은 가게가 두 번 나오면 한 번만 걸어요.</li>
        </ul>
      </section>
      <section className="prose">
        <h2>직접 센 숫자</h2>
        <p>
          “9개 업종”과 “같은 미용실 1곳”은 걸린 간판을 이름 골목이 직접 센 값이에요. GenRank가 발표한 값이 아닙니다. 간판을 누르면 나오는
          질문과 “답변 3번 중 1번”은 GenRank의 기록이고, 원본으로 가는 링크를 함께 둡니다.
        </p>
      </section>
      <section className="prose" id="words">
        <h2>말마다 모인 업종</h2>
        <p>
          “하늘은 장례에 모여 있다” 같은 <Link href="/words">발견</Link>은 {TRADE_NAMES.length}개 업종에서 AI 답변에 나온 이름을 업종마다 200개까지 모아 직접
          센 값이에요.
        </p>
        <ul>
          <li>이름의 앞이 아니어도 그 말이 들어 있으면 세요. “마음사랑”은 “사랑”에도 들어가요.</li>
          <li>지점만 다른 가게는 하나로 세요. 이름만 보고 가리기 때문에 틀릴 수 있어요.</li>
          <li>뜻이 다른데 글자만 겹치는 말은 아는 대로 뺐어요. “사랑니”는 “사랑”으로 세지 않아요.</li>
          <li>모든 업종을 다 본 것은 아니에요. 살펴본 업종 안에서의 이야기예요.</li>
        </ul>
      </section>
      <section className="prose">
        <h2>알 수 없는 것</h2>
        <ul>
          <li>전국의 모든 가게를 보여 주지는 않아요. AI 답변에 나오지 않은 가게는 빠지고, 한 번에 찾을 수 있는 이름은 20개까지예요.</li>
          <li>상표로 등록됐는지, 써도 되는 이름인지는 알 수 없어요. 상표는 KIPRIS에서 따로 찾아보세요.</li>
          <li>어느 가게가 더 좋은지 말하지 않아요. 간판이 걸린 차례는 순위가 아니에요.</li>
          <li>건물 모양과 간판 색은 그림이에요. 실제 가게의 모습이 아닙니다.</li>
        </ul>
      </section>
      <section className="prose">
        <h2>새 간판이 걸리는 날</h2>
        <p>
          <Link href="/names">이름 모음</Link>의 골목은 매주 월요일에 새 측정으로 바꿉니다. 모음에 없는 이름은 넣을 때 바로 찾아 일주일 동안
          저장해 둡니다.
        </p>
      </section>
      <section className="prose">
        <h2>넣은 이름은 어디로 가나요</h2>
        <p>
          간판을 찾으려고 넣은 이름을 GenRank에 물어봅니다. 고른 업종과 나란히 놓은 후보는 지금 쓰는 브라우저에만 저장해요. 회원 가입은
          없습니다. 만든 코드는 <a href={REPOSITORY}>GitHub</a>에 공개했습니다.
        </p>
      </section>
      <SiteFooter weekStart={savedWeek} />
    </main>
  );
}
