"use client";

import { useEffect, useState } from "react";
import { josa, withRo } from "@/lib/text.ts";
import { failureText, type Failure } from "./useLoaded";

const KIPRIS = "https://www.kipris.or.kr/";

export function Pick({ name, trade }: { name: string; trade: string }) {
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
      <a className="step" href={KIPRIS} target="_blank" rel="noopener" onClick={copy}>
        상표 검색하러 가기
        <small>이름을 복사하고 KIPRIS를 새 창으로 엽니다. 이름 골목에서는 상표 등록 여부를 알 수 없어요.</small>
      </a>
      <p role="status">{message}</p>
      <Picture name={name} trade={trade} />
    </section>
  );
}

type Drawing = { state: "idle" | "loading" } | { state: "ready"; file: File; url: string } | { state: "failed"; text: string };

function Picture({ name, trade }: { name: string; trade: string }) {
  const [drawing, setDrawing] = useState<Drawing>({ state: "idle" });
  const url = drawing.state === "ready" ? drawing.url : null;
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url]);

  async function draw() {
    setDrawing({ state: "loading" });
    try {
      const response = await fetch(`/api/picture?${new URLSearchParams({ name, trade, kind: "save" })}`);
      if (!response.ok) {
        const body: Partial<Failure> | null = await response.json().catch(() => null);
        throw { error: body?.error ?? "down", retryAfterSeconds: body?.retryAfterSeconds ?? null } satisfies Failure;
      }
      const file = new File([await response.blob()], `${name}-골목.png`, { type: "image/png" });
      setDrawing({ state: "ready", file, url: URL.createObjectURL(file) });
    } catch (cause) {
      const failure = cause instanceof Error ? { error: "offline", retryAfterSeconds: null } : (cause as Failure);
      setDrawing({ state: "failed", text: failureText(failure) });
    }
  }

  // 휴대폰에서는 공유 창을 열어야 사진첩에 저장하거나 바로 보낼 수 있다.
  const canShare =
    drawing.state === "ready" && matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [drawing.file] });

  return (
    <div className="picture">
      {drawing.state === "ready" ? (
        <>
          <img src={drawing.url} width={1200} height={900} alt={`${name} 골목에 내 간판이 걸린 그림`} />
          {canShare ? (
            <button type="button" className="go" onClick={() => navigator.share({ files: [drawing.file] }).catch(() => {})}>
              저장하거나 보내기
            </button>
          ) : (
            <a className="go" href={drawing.url} download={drawing.file.name}>
              그림 저장
            </a>
          )}
        </>
      ) : (
        <button type="button" className="step" disabled={drawing.state === "loading"} onClick={draw}>
          {drawing.state === "loading" ? "그림을 그리는 중이에요" : "간판 업체에 보낼 그림 만들기"}
          <small>내 간판이 걸린 골목을 그림 한 장으로 만듭니다.</small>
        </button>
      )}
      {drawing.state === "failed" && <p role="alert">{drawing.text}</p>}
    </div>
  );
}
