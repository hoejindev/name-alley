"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { MAX_CANDIDATES } from "@/lib/candidates.ts";
import { alleyPath } from "@/lib/links.ts";
import { boardOf } from "@/lib/look.ts";
import { countTrades, normalizeName, type Alley } from "@/lib/signs.ts";
import { isSameTrade, type TradeLabel } from "@/lib/trades.ts";
import { failureText, useLoaded } from "./useLoaded";

type Props = {
  current: string;
  currentAlley: Alley | null;
  names: string[];
  trade: TradeLabel;
  onAdd: (name: string) => void;
  onRemove: (name: string) => void;
};

export function Compare({ current, currentAlley, names, trade, onAdd, onRemove }: Props) {
  const [input, setInput] = useState("");
  const [help, setHelp] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    const name = normalizeName(input);
    if (!name) return setHelp("이름은 한글, 영문, 숫자로 2자에서 10자까지 넣어 주세요.");
    if (names.includes(name)) return setHelp("이미 나란히 놓은 이름이에요.");
    setHelp("");
    setInput("");
    onAdd(name);
  }

  return (
    <section className="compare" aria-labelledby="compare-title">
      <h2 id="compare-title">후보 이름을 나란히</h2>
      <ul>
        {names.map((name) =>
          name === current ? (
            <li key={name} aria-current="true">
              <strong>{name}</strong>
              {currentAlley ? <Signs alley={currentAlley} trade={trade} /> : <span className="note">아직 볼 수 없어요.</span>}
            </li>
          ) : (
            <Candidate key={name} name={name} trade={trade} onRemove={onRemove} />
          ),
        )}
      </ul>
      {names.length < MAX_CANDIDATES ? (
        <form onSubmit={submit} noValidate>
          <input
            aria-label="견줄 이름"
            aria-invalid={help !== ""}
            aria-describedby={help ? "compare-help" : undefined}
            placeholder="다른 후보"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            autoComplete="off"
            enterKeyHint="done"
          />{" "}
          <button className="go">옆에 놓기</button>
          {help && (
            <p className="help" id="compare-help" role="alert">
              {help}
            </p>
          )}
        </form>
      ) : (
        <p className="note">세 개까지 놓을 수 있어요. 하나를 빼면 다른 이름을 넣을 수 있어요.</p>
      )}
    </section>
  );
}

function Candidate({ name, trade, onRemove }: { name: string; trade: TradeLabel; onRemove: (name: string) => void }) {
  const [attempt, setAttempt] = useState(0);
  const loaded = useLoaded<Alley>(`/api/alley?name=${encodeURIComponent(name)}`, null, attempt);
  return (
    <li>
      <strong>
        <Link href={alleyPath(name)} prefetch={false}>
          {name}
        </Link>
      </strong>
      {loaded.state === "ready" && <Signs alley={loaded.value} trade={trade} />}
      {loaded.state === "loading" && <span className="note">골목을 밝히는 중이에요.</span>}
      {loaded.state === "failed" && (
        <span className="note">
          {failureText(loaded)}{" "}
          <button type="button" className="again" onClick={() => setAttempt((count) => count + 1)}>
            다시 밝히기
          </button>
        </span>
      )}
      <button type="button" className="again" aria-label={`${name} 빼기`} onClick={() => onRemove(name)}>
        빼기
      </button>
    </li>
  );
}

function Signs({ alley, trade }: { alley: Alley; trade: TradeLabel }) {
  const same = alley.signs.filter((sign) => isSameTrade(trade, sign.categoryKey)).length;
  return (
    <span>
      <span className="chips" aria-hidden="true">
        {alley.signs.map((sign, index) => (
          <i key={sign.id} style={{ background: boardOf(sign, index).background }} />
        ))}
        <i className="me" />
      </span>
      <small>
        {alley.signs.length === 0 ? "빈 골목" : `${countTrades(alley.signs)}개 업종, 같은 ${trade} ${same}곳`}
      </small>
    </span>
  );
}
