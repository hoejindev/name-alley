"use client";

import { useEffect, useRef } from "react";
import { signText } from "@/lib/text.ts";
import type { Sign } from "@/lib/signs.ts";
import { ShopIcon } from "./ShopIcon";

const WALLS = ["#d9c9a3", "#a9bfae", "#d98f6c", "#c7b7b0", "#8fae9f", "#e0b04f", "#b9a58a", "#cfd3bd", "#c97b63"];
const HEIGHTS = [318, 272, 352, 296, 336, 262];
const BOARDS = [
  { background: "#c8402b", color: "#fff6df", font: "Black Han Sans" },
  { background: "#f4ecd6", color: "#1f4a3c", font: "Song Myung" },
  { background: "#1f4a3c", color: "#f6dc8c", font: "Do Hyeon" },
  { background: "#efb832", color: "#2a2117", font: "Jua" },
  { background: "#fffaf0", color: "#b0342a", font: "Song Myung" },
  { background: "#28506b", color: "#fff6df", font: "Do Hyeon" },
  { background: "#6b3427", color: "#f5dfb8", font: "Song Myung" },
];

export function boardOf(sign: Sign, index: number) {
  return BOARDS[(index * 3 + sign.name.length) % BOARDS.length];
}

type Props = {
  name: string;
  trade: string;
  signs: Sign[];
  selectedId: string | null;
  onSelect: (sign: Sign) => void;
};

export function Street({ name, trade, signs, selectedId, onSelect }: Props) {
  const street = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (street.current) street.current.scrollLeft = 0;
  }, [name]);

  function walkToMine() {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    street.current?.scrollTo({ left: street.current.scrollWidth, behavior: calm ? "auto" : "smooth" });
  }

  return (
    <div className="alley">
      <div className="street" ref={street} tabIndex={0} role="group" aria-label={`${name} 골목. 옆으로 넘겨 보세요`}>
        <div className="row">
          {signs.length === 0 && <span className="lot" />}
          {signs.map((sign, index) => (
            <Shop key={sign.id} sign={sign} index={index} selected={sign.id === selectedId} onSelect={onSelect} />
          ))}
          <div className="shop mine">
            <span className="new">내 간판</span>
            <span className="sign" style={{ fontSize: name.length > 7 ? 19 : name.length > 5 ? 25 : 32 }}>
              {name}
            </span>
            <span className="trade">{trade}</span>
            <span className="front">
              <span className="win" />
              <span className="door" />
            </span>
          </div>
          <span className="lot" />
          {signs.length === 0 && <span className="lot" />}
        </div>
      </div>
      <div className="hint">
        {signs.length === 0 ? (
          "아직 조용한 골목이에요."
        ) : (
          <>
            간판을 눌러 보세요.
            <button type="button" onClick={walkToMine}>
              내 간판 보러 가기
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function Shop({ sign, index, selected, onSelect }: { sign: Sign; index: number; selected: boolean; onSelect: Props["onSelect"] }) {
  const text = signText(sign.name);
  const board = boardOf(sign, index);
  const vertical = text.length <= 5 && index % 3 === 2;
  const fontSize = text.length > 14 ? 18 : text.length > 8 ? 22 : 25;
  // 띄어쓰기 없는 가장 긴 말이 한 줄에 들어가는 너비
  const longest = Math.max(...text.split(" ").map((word) => word.length));
  const width = vertical ? 148 : Math.max(158, Math.min(206, text.length * 17 + 46), longest * fontSize + 40);
  return (
    <button
      type="button"
      className={vertical ? "shop vertical" : "shop"}
      aria-pressed={selected}
      onClick={() => onSelect(sign)}
      style={{ width, height: HEIGHTS[index % HEIGHTS.length], background: WALLS[(index * 2 + 3) % WALLS.length] }}
    >
      <span className="upper">
        <i />
        <i />
        {width > 170 && <i />}
      </span>
      <span className="sign" style={{ background: board.background, color: board.color, fontFamily: `"${board.font}", sans-serif`, fontSize }}>
        {text}
      </span>
      <span className="trade">{sign.categoryName}</span>
      <span className="front">
        <span className="win">
          <ShopIcon category={sign.categoryKey} />
        </span>
        <span className="door" />
      </span>
    </button>
  );
}

export function DarkStreet({ message }: { message: string }) {
  return (
    <div className="alley dark">
      <div className="street">
        <div className="row" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <span key={index} className="shop" style={{ width: 170, height: HEIGHTS[index] }} />
          ))}
        </div>
      </div>
      <div className="hint" role="status">
        {message}
      </div>
    </div>
  );
}
