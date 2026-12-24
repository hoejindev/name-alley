"use client";

import { useState } from "react";
import { josa, withRo } from "@/lib/text.ts";

const KIPRIS = "https://www.kipris.or.kr/";

export function Pick({ name }: { name: string }) {
  const ending = withRo(name).slice(name.length); // "으로" 또는 "로"
  const [message, setMessage] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(name);
      setMessage(`‘${name}’${josa(name, "을", "를")} 복사했어요. KIPRIS 검색창에 붙여 넣으세요.`);
    } catch {
      setMessage(`복사하지 못했어요. KIPRIS 검색창에 ‘${name}’${josa(name, "을", "를")} 직접 적어 주세요.`);
    }
  }

  return (
    <section className="pick" aria-labelledby="pick-title">
      <h2 id="pick-title">‘{name}’{ending} 정했다면</h2>
      {/* 복사가 막혀도 링크는 열린다. */}
      <a href={KIPRIS} target="_blank" rel="noopener" onClick={copy}>
        상표 검색하러 가기
        <small>이름을 복사하고 KIPRIS를 새 창으로 엽니다. 이름 골목에서는 상표 등록 여부를 알 수 없어요.</small>
      </a>
      <p role="status">{message}</p>
    </section>
  );
}
