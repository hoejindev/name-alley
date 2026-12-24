"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { countTrades, normalizeName, type Alley, type Sign, type SignDetail } from "@/lib/signs.ts";
import { josa, signText, waitLabel, weekLabel } from "@/lib/text.ts";
import { isSameTrade, TRADES, type TradeLabel } from "@/lib/trades.ts";
import { DarkStreet, Street } from "./Street";

type Failure = { error: string; retryAfterSeconds: number | null };
type Loaded<T> = { state: "loading"; slow: boolean } | { state: "ready"; value: T } | ({ state: "failed" } & Failure);

const TRADE_KEY = "name-alley:trade";
const SLOW_MS = 3000;

async function request<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal }).catch((cause) => {
    if (signal.aborted) throw cause;
    throw { error: "offline", retryAfterSeconds: null } satisfies Failure;
  });
  const body = await response.json().catch(() => null);
  if (response.ok && body) return body as T;
  throw { error: body?.error ?? "down", retryAfterSeconds: body?.retryAfterSeconds ?? null } satisfies Failure;
}

/** url이 null이면 부르지 않고 initial을 그대로 쓴다. */
function useLoaded<T>(url: string | null, initial: T | null, attempt: number): Loaded<T> {
  const [result, setResult] = useState<{ url: string | null; attempt: number; loaded: Loaded<T> } | null>(null);
  useEffect(() => {
    if (!url) return;
    const abort = new AbortController();
    const put = (loaded: Loaded<T>) => {
      if (!abort.signal.aborted) setResult({ url, attempt, loaded });
    };
    const slow = setTimeout(() => put({ state: "loading", slow: true }), SLOW_MS);
    request<T>(url, abort.signal)
      .then((value) => put({ state: "ready", value }))
      .catch((failure: Failure) => put({ state: "failed", ...failure }))
      .finally(() => clearTimeout(slow));
    return () => {
      clearTimeout(slow);
      abort.abort();
    };
  }, [url, attempt]);
  if (initial) return { state: "ready", value: initial };
  return result && result.url === url && result.attempt === attempt ? result.loaded : { state: "loading", slow: false };
}

function failureText({ error, retryAfterSeconds }: Failure): string {
  const when = retryAfterSeconds ? `${waitLabel(retryAfterSeconds)} 뒤에` : "잠시 뒤에";
  if (error === "quota") return `새 이름을 찾아볼 수 있는 횟수를 다 썼어요. ${when} 다시 열려요. 아래의 다른 골목은 지금도 걸을 수 있어요.`;
  if (error === "busy") return `지금 골목을 찾는 사람이 많아요. ${when} 다시 눌러 주세요.`;
  if (error === "offline") return "인터넷 연결을 확인하고 다시 눌러 주세요.";
  if (error === "missing") return "이 이름의 기록을 찾지 못했어요.";
  return `지금은 자료를 받아 오지 못했어요. ${when} 다시 눌러 주세요.`;
}

export function AlleyView({ name, alley, examples }: { name: string; alley: Alley | null; examples: string[] }) {
  const router = useRouter();
  const [trade, setTrade] = useState<TradeLabel>("미용실");
  const [input, setInput] = useState(name);
  const [invalid, setInvalid] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [selected, setSelected] = useState<Sign | null>(null);
  const loaded = useLoaded<Alley>(alley ? null : `/api/alley?name=${encodeURIComponent(name)}`, alley, attempt);

  useEffect(() => {
    try {
      const stored = TRADES.find((item) => item.label === localStorage.getItem(TRADE_KEY));
      if (stored) setTrade(stored.label);
    } catch {
      // 저장소를 막아 둔 브라우저에서는 기본 업종을 쓴다.
    }
  }, []);

  function changeTrade(label: TradeLabel) {
    setTrade(label);
    try {
      localStorage.setItem(TRADE_KEY, label);
    } catch {
      // 저장하지 못해도 이번 화면에서는 그대로 쓸 수 있다.
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const next = normalizeName(input);
    setInvalid(!next);
    if (!next) return;
    setSelected(null);
    if (next === name) setAttempt((count) => count + 1);
    else router.push(`/alley/${encodeURIComponent(next)}`);
  }

  return (
    <main>
      <header>
        <Link className="logo" href="/">
          이름 골목
        </Link>
        <h1>간판 맡기기 전에, 그 이름이 이미 걸린 골목을 걸어 보세요.</h1>
        <form onSubmit={submit} noValidate>
          <span className="phrase">
            <select aria-label="내 업종" value={trade} onChange={(event) => changeTrade(event.target.value as TradeLabel)}>
              {TRADES.map((item) => (
                <option key={item.label}>{item.label}</option>
              ))}
            </select>
            에
          </span>{" "}
          <span className="phrase">
            <input
              aria-label="가게 이름"
              aria-invalid={invalid}
              aria-describedby={invalid ? "name-help" : undefined}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              autoComplete="off"
              enterKeyHint="go"
            />{" "}
            간판을
          </span>{" "}
          <button className="go">걸어 보기</button>
          {invalid && (
            <p className="help" id="name-help" role="alert">
              이름은 한글, 영문, 숫자로 2자에서 10자까지 넣어 주세요.
            </p>
          )}
        </form>
      </header>

      {loaded.state === "loading" && (
        <DarkStreet message={loaded.slow ? "조금 오래 걸리네요. 골목을 계속 밝히는 중이에요." : "골목을 밝히는 중이에요."} />
      )}
      {loaded.state === "failed" && (
        <>
          <DarkStreet message="골목에 불이 들어오지 않았어요." />
          <section role="alert">
            <p className="fact">{failureText(loaded)}</p>
            <button type="button" className="go" onClick={() => setAttempt((count) => count + 1)}>
              다시 밝히기
            </button>
          </section>
        </>
      )}
      {loaded.state === "ready" && (
        <Ready alley={loaded.value} trade={trade} selected={selected} onSelect={setSelected} />
      )}

      <nav className="others" aria-label="다른 이름 골목">
        <h2>다른 이름 골목</h2>
        <ul>
          {examples
            .filter((example) => example !== name)
            .map((example) => (
              <li key={example}>
                <Link href={`/alley/${encodeURIComponent(example)}`} prefetch={false}>
                  {example}
                </Link>
              </li>
            ))}
        </ul>
      </nav>

      <footer>
        출처: <a href="https://www.genrank.com/ko-kr">GenRank.com</a>
        {loaded.state === "ready" && `, ${weekLabel(loaded.value.weekStart)}`}. 최근 4주 동안 AI 답변에 나온 이름 가운데 확인된 간판만 걸었습니다.
        품질이나 판매 순위가 아닙니다.
      </footer>
    </main>
  );
}

function Ready({ alley, trade, selected, onSelect }: { alley: Alley; trade: TradeLabel; selected: Sign | null; onSelect: (sign: Sign) => void }) {
  const { name, signs } = alley;
  const same = signs.filter((sign) => isSameTrade(trade, sign.categoryKey)).length;
  return (
    <>
      <Street name={name} trade={trade} signs={signs} selectedId={selected?.id ?? null} onSelect={onSelect} />
      {selected && <Story key={selected.id} sign={selected} />}
      <section>
        {signs.length > 0 ? (
          <>
            <p className="fact">
              <b>{name}</b> 간판은 <b>{countTrades(signs)}개 업종</b>에 걸려 있어요. {trade}
              {josa(trade, "은", "는")} {same > 0 ? `벌써 ${same}곳이 보여요.` : "아직 보이지 않아요."}
            </p>
            <p className="note">
              업종 수는 이름 골목이 직접 센 값입니다.
              {alley.hasMore && " 한 번에 찾아볼 수 있는 이름이 20개라, 걸리지 않은 간판이 더 있을 수 있어요."}
            </p>
          </>
        ) : (
          <>
            <p className="fact">
              <b>{name}</b>
              {josa(name, "이라는", "라는")} 간판은 이 골목에 아직 없어요.
            </p>
            <p className="note">써도 되는 이름이라는 뜻은 아니에요. AI 답변에 나오지 않은 가게가 있을 수 있어요.</p>
          </>
        )}
      </section>
    </>
  );
}

function Story({ sign }: { sign: Sign }) {
  const [attempt, setAttempt] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const loaded = useLoaded<SignDetail>(sign.detail ? null : `/api/sign?id=${sign.id}`, sign.detail ?? null, attempt);
  const text = signText(sign.name);

  useEffect(() => {
    box.current?.scrollIntoView({ block: "nearest" });
  }, [loaded.state]);

  return (
    <div className="talk" ref={box} aria-live="polite">
      {loaded.state === "loading" && <p>{text} 이야기를 찾고 있어요.</p>}
      {loaded.state === "failed" && (
        <p>
          {failureText(loaded)}{" "}
          <button type="button" className="again" onClick={() => setAttempt((count) => count + 1)}>
            다시 찾기
          </button>
        </p>
      )}
      {loaded.state === "ready" && (
        <>
          <p>누군가 AI에게 이렇게 물었을 때</p>
          <q>{loaded.value.question}</q>
          <p>
            <b>{sign.name}</b>
            {josa(text, "이", "가")} 답변 {loaded.value.trials}번 중 {loaded.value.mentions}번 나왔어요.
            {loaded.value.questionCount > 1 && ` 이런 질문이 ${loaded.value.questionCount - 1}개 더 있어요.`}
          </p>
          <p className="note">
            <a href={`https://www.genrank.com/ko-kr/q/${encodeURIComponent(loaded.value.questionSlug)}`}>질문 원본</a>{" "}
            <a href={`https://www.genrank.com/ko-kr/e/${encodeURIComponent(sign.slug)}`}>이름 원본</a> (GenRank.com)
          </p>
        </>
      )}
    </div>
  );
}
