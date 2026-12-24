"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { addCandidate, parseCandidates, shownNames } from "@/lib/candidates.ts";
import { countTrades, normalizeName, type Alley, type Sign, type SignDetail } from "@/lib/signs.ts";
import { alleyPath, entityLink, questionLink } from "@/lib/links.ts";
import { josa, signText, weekLabel } from "@/lib/text.ts";
import { isSameTrade, TRADES, type TradeLabel } from "@/lib/trades.ts";
import type { WordReport, WordUse } from "@/lib/words.ts";
import { Compare } from "./Compare";
import { Pick } from "./Pick";
import { FindingStrip } from "./FindingStrip";
import { WordStory } from "./WordStory";
import { SiteFooter } from "./SiteFooter";
import { DarkStreet, Street } from "./Street";
import { failureText, useLoaded } from "./useLoaded";

const TRADE_KEY = "name-alley:trade";
const CANDIDATES_KEY = "name-alley:candidates";

function remember(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // 저장소를 막아 둔 브라우저에서는 이번 화면에서만 쓴다.
  }
}

type Props = {
  name: string;
  alley: Alley | null;
  examples: string[];
  words: WordReport;
  wordsWeek: string;
  finding?: { report: WordReport; lean: WordUse };
};

export function AlleyView({ name, alley, examples, words, wordsWeek, finding }: Props) {
  const router = useRouter();
  const [trade, setTrade] = useState<TradeLabel>("미용실");
  const [input, setInput] = useState(name);
  const [candidates, setCandidates] = useState<string[]>([]);
  const [invalid, setInvalid] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [selected, setSelected] = useState<Sign | null>(null);
  const loaded = useLoaded<Alley>(alley ? null : `/api/alley?name=${encodeURIComponent(name)}`, alley, attempt);

  useEffect(() => {
    try {
      const stored = TRADES.find((item) => item.label === localStorage.getItem(TRADE_KEY));
      if (stored) setTrade(stored.label);
      setCandidates(parseCandidates(localStorage.getItem(CANDIDATES_KEY)));
    } catch {
      // 저장소를 막아 둔 브라우저에서는 기본 업종을 쓴다.
    }
  }, []);

  function changeTrade(label: TradeLabel) {
    setTrade(label);
    remember(TRADE_KEY, label);
  }

  function changeCandidates(names: string[]) {
    setCandidates(names);
    remember(CANDIDATES_KEY, JSON.stringify(names));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const next = normalizeName(input);
    setInvalid(!next);
    if (!next) return;
    setSelected(null);
    if (next === name) setAttempt((count) => count + 1);
    else {
      changeCandidates(addCandidate(candidates, next));
      router.push(alleyPath(next));
    }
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
      {finding && <FindingStrip finding={finding} />}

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

      <WordStory report={words} trade={trade} weekStart={wordsWeek} />
      <Compare
        current={name}
        currentAlley={loaded.state === "ready" ? loaded.value : null}
        names={shownNames(name, candidates)}
        trade={trade}
        onAdd={(added) => changeCandidates(addCandidate(shownNames(name, candidates), added))}
        onRemove={(removed) => changeCandidates(candidates.filter((item) => item !== removed))}
      />
      {loaded.state === "ready" && <Pick key={trade} name={name} trade={trade} />}

      <nav className="others" aria-label="다른 이름 골목">
        <h2>다른 이름 골목</h2>
        <ul>
          {examples.map((example) => (
            <li key={example}>
              <Link href={alleyPath(example)} prefetch={false}>
                {example}
              </Link>
            </li>
          ))}
        </ul>
        <Link className="all" href="/names" prefetch={false}>
          이름 모음 전체 보기
        </Link>
      </nav>

      <SiteFooter weekStart={loaded.state === "ready" ? loaded.value.weekStart : undefined} />
    </main>
  );
}

function Ready({ alley, trade, selected, onSelect }: { alley: Alley; trade: TradeLabel; selected: Sign | null; onSelect: (sign: Sign) => void }) {
  const { name, signs } = alley;
  const same = signs.filter((sign) => isSameTrade(trade, sign.categoryKey)).length;
  return (
    <>
      <Street name={name} trade={trade} signs={signs} selectedId={selected?.id ?? null} onSelect={onSelect} />
      {selected && <Story key={selected.id} sign={selected} weekStart={alley.weekStart} />}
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
            <SignList signs={signs} />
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

/** 골목을 글로 읽는 목록. 접혀 있어도 첫 HTML에 들어 있다. */
function SignList({ signs }: { signs: Sign[] }) {
  return (
    <details className="list">
      <summary>간판 {signs.length}개를 목록으로 보기</summary>
      <ul>
        {signs.map((sign) => (
          <li key={sign.id}>
            <a href={entityLink(sign.slug)}>{sign.name}</a> <small>{sign.categoryName}</small>
            {sign.detail && (
              <p>
                질문: <a href={questionLink(sign.detail.questionSlug)}>{sign.detail.question}</a>
              </p>
            )}
          </li>
        ))}
      </ul>
      <p className="note">이름과 질문을 누르면 GenRank.com 원본이 열려요.</p>
    </details>
  );
}

function Story({ sign, weekStart }: { sign: Sign; weekStart: string }) {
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
            <a href={questionLink(loaded.value.questionSlug)}>질문 원본</a>{" "}
            <a href={entityLink(sign.slug)}>이름 원본</a> GenRank.com, {weekLabel(weekStart)}
          </p>
        </>
      )}
    </div>
  );
}
