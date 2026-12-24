"use client";

import { useEffect, useRef } from "react";
import { signText } from "@/lib/text.ts";
import { HEIGHTS, shopSize } from "@/lib/look.ts";
import type { Sign } from "@/lib/signs.ts";
import { Garden, Mine, Neighbor, Skyline } from "./Building";

type Props = {
  name: string;
  trade: string;
  signs: Sign[];
  selectedId: string | null;
  onSelect: (sign: Sign) => void;
};

export function Street({ name, trade, signs, selectedId, onSelect }: Props) {
  const street = useRef<HTMLDivElement>(null);
  const mine = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (street.current) street.current.scrollLeft = 0;
  }, [name]);

  function walkToMine() {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    mine.current?.scrollIntoView({ block: "nearest", inline: "center", behavior: calm ? "auto" : "smooth" });
  }

  return (
    <div className="alley">
      <Skyline height={430} />
      <div className="street" ref={street} tabIndex={0} role="group" aria-label={`${name} 골목. 옆으로 넘겨 보세요`}>
        <div className="row">
          {signs.length === 0 && (
            <span className="garden">
              <Garden />
            </span>
          )}
          {signs.map((sign, index) => (
            <Shop key={sign.id} sign={sign} index={index} selected={sign.id === selectedId} onSelect={onSelect} />
          ))}
          <div className="mine" ref={mine}>
            <Mine name={name} trade={trade} width={290} scale={0.86} />
          </div>
          <span className="garden">
            <Garden />
          </span>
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
  return (
    <button type="button" className="shop" aria-pressed={selected} onClick={() => onSelect(sign)}>
      <Neighbor sign={sign} index={index} text={text} trade={sign.categoryName} height={HEIGHTS[index % HEIGHTS.length]} {...shopSize(text)} />
    </button>
  );
}

export function DarkStreet({ message }: { message: string }) {
  return (
    <div className="alley dark">
      <Skyline height={430} />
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
