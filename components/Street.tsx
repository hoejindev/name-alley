"use client";

import { useEffect, useRef } from "react";
import { signText } from "@/lib/text.ts";
import { boardOf, HEIGHTS, shopSize, wallOf } from "@/lib/look.ts";
import type { Sign } from "@/lib/signs.ts";
import { ShopIcon } from "./ShopIcon";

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
  const { width, fontSize } = shopSize(text);
  return (
    <button
      type="button"
      className={vertical ? "shop vertical" : "shop"}
      aria-pressed={selected}
      onClick={() => onSelect(sign)}
      style={{ width: vertical ? 148 : width, height: HEIGHTS[index % HEIGHTS.length], background: wallOf(index) }}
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
