/**
 * 화면의 골목과 저장용 그림이 함께 쓰는 건물.
 * 그림을 만드는 도구가 CSS 파일을 읽지 못해서 모양을 모두 style에 적는다.
 */
import { boardOf } from "@/lib/look.ts";
import type { Sign } from "@/lib/signs.ts";
import { ShopIcon } from "./ShopIcon";

export const INK = "#1b2327";
export const CREAM = "#f6ecd6";
const LIT = "#ffd98a";
const GLASS = "#54717c";

/** 뒤쪽에 멀리 보이는 건물. 데이터가 아니라 배경이다. */
export function Skyline({ height }: { height: number }) {
  const blocks = [120, 90, 150, 70, 130, 100, 160, 80, 140, 100, 60];
  return (
    <span style={{ display: "flex", position: "absolute", left: 0, right: 0, bottom: 46, alignItems: "flex-end" }}>
      {blocks.map((width, index) => (
        <span key={index} style={{ display: "flex", flex: width, height: height * (0.42 + ((index * 7) % 5) * 0.045), background: index % 2 ? "#2b4351" : "#263c4a" }} />
      ))}
    </span>
  );
}

export function Garden() {
  const bushes = [54, 78, 60, 88, 66];
  return (
    <span style={{ display: "flex", flex: 1, alignItems: "flex-end", justifyContent: "space-around", height: 130, overflow: "hidden", borderBottom: "26px solid #55625c" }}>
      {bushes.map((size, index) => (
        <span key={index} style={{ width: size, height: size, flexShrink: 0, borderRadius: "999px 999px 0 0", background: index % 2 ? "#3f6454" : "#34584a" }} />
      ))}
    </span>
  );
}

type ShopProps = { sign: Sign; index: number; text: string; trade: string; width: number; fontSize: number; height: number; scale?: number };

/** 이웃 가게. 유리, 벽돌, 콘크리트와 나무 건물이 번갈아 나온다. */
export function Neighbor({ sign, index, text, trade, width, fontSize, height, scale = 1 }: ShopProps) {
  const px = (value: number) => Math.round(value * scale);
  const board = boardOf(sign, index);
  const concept = index % 3;
  const wall = ["#2d3a41", ["#a2523c", "#8c4a3b"][index % 2], ["#c9c3b6", "#b5b9b4"][index % 2]][concept];
  const icon = <ShopIcon category={sign.categoryKey} size={px(46)} />;
  return (
    <span style={{ display: "flex", flexDirection: "column", flexGrow: 1, width: px(width), height, background: wall }}>
      {concept === 0 && <GlassFloors px={px} />}
      {concept === 1 && <BrickFloors px={px} />}
      {concept === 2 && <ConcreteFloors px={px} />}
      <span className="sign" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", alignContent: "center", justifyContent: "center", minHeight: px(58), margin: `0 ${px(concept === 0 ? 0 : 9)}px`, padding: px(6), background: board.background, color: board.color, fontFamily: board.font, fontSize: px(fontSize), lineHeight: 1.1, textAlign: "center", wordBreak: "keep-all" }}>
        {text}
      </span>
      <span style={{ display: "flex", justifyContent: "center", height: px(26), padding: `0 ${px(4)}px`, lineHeight: `${px(26)}px`, color: concept === 2 ? INK : CREAM, fontFamily: "Do Hyeon", fontSize: px(15) }}>
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{trade}</span>
      </span>
      {concept === 1 && <Awning px={px} color={board.background === "#f4ecd6" || board.background === "#fffaf0" ? "#1f4a3c" : board.background} />}
      <span style={{ display: "flex", height: px(concept === 0 ? 108 : 94), margin: `0 ${px(concept === 0 ? 5 : 12)}px`, border: `${px(4)}px solid ${concept === 2 ? "#8a5f3c" : INK}`, borderBottom: "none", background: LIT }}>
        <span style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "center" }}>{icon}</span>
        <span style={{ display: "flex", alignItems: "center", width: px(44), borderLeft: `${px(4)}px solid ${concept === 2 ? "#8a5f3c" : INK}`, background: concept === 0 ? "#ffe7b3" : concept === 1 ? "#4a2d22" : "#a87448" }}>
          <span style={{ width: px(4), height: px(24), marginLeft: px(5), background: concept === 0 ? INK : "#f0d28a" }} />
        </span>
      </span>
    </span>
  );
}

type Floors = { px: (value: number) => number };

/** 유리 건물: 층마다 유리창이 이어진다. */
function GlassFloors({ px }: Floors) {
  return (
    <span style={{ display: "flex", flex: 1, flexDirection: "column", overflow: "hidden", padding: `${px(8)}px ${px(5)}px` }}>
      {[0, 1, 2, 3].map((row) => (
        <span key={row} style={{ display: "flex", flex: 1, marginBottom: px(5) }}>
          {[0, 1, 2, 3].map((column) => (
            <span key={column} style={{ display: "flex", flex: 1, marginLeft: column ? px(4) : 0, background: (row * 3 + column * 5) % 7 === 1 ? LIT : (row + column) % 2 ? GLASS : "#466069" }} />
          ))}
        </span>
      ))}
    </span>
  );
}

/** 벽돌 건물: 둥근 창과 돌림띠 */
function BrickFloors({ px }: Floors) {
  return (
    <span style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "space-around", padding: `0 ${px(12)}px`, borderTop: `${px(9)}px solid #d8b48c` }}>
      {[0, 1, 2].map((key) => (
        <span key={key} style={{ width: px(32), height: px(56), border: `${px(3)}px solid #e3c4a0`, borderRadius: `${px(16)}px ${px(16)}px 0 0`, background: key === 1 ? LIT : "#39474c" }} />
      ))}
    </span>
  );
}

/** 콘크리트와 나무 건물: 큰 창 하나와 나무 살, 옥상 화분 */
function ConcreteFloors({ px }: Floors) {
  return (
    <span style={{ display: "flex", flex: 1, flexDirection: "column" }}>
      <span style={{ display: "flex", alignItems: "flex-end", height: px(16), padding: `0 ${px(10)}px`, background: "#7d837d" }}>
        {[0, 1, 2, 3].map((key) => (
          <span key={key} style={{ width: px(22), height: px(12), marginRight: px(4), borderRadius: `${px(12)}px ${px(12)}px 0 0`, background: "#3f6454" }} />
        ))}
      </span>
      <span style={{ display: "flex", flex: 1, padding: `${px(14)}px ${px(12)}px` }}>
        <span style={{ display: "flex", flex: 2, flexDirection: "column", border: `${px(4)}px solid ${INK}`, background: LIT }}>
          <span style={{ display: "flex", flex: 1, borderBottom: `${px(4)}px solid ${INK}` }} />
          <span style={{ display: "flex", flex: 2 }} />
        </span>
        <span style={{ display: "flex", flex: 1, justifyContent: "space-between", marginLeft: px(8) }}>
          {[0, 1, 2, 3, 4].map((key) => (
            <span key={key} style={{ width: px(6), background: "#96683f" }} />
          ))}
        </span>
      </span>
    </span>
  );
}

function Awning({ px, color }: Floors & { color: string }) {
  return (
    <span style={{ display: "flex", height: px(16), margin: `0 ${px(6)}px` }}>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((key) => (
        <span key={key} style={{ display: "flex", flex: 1, borderRadius: `0 0 ${px(8)}px ${px(8)}px`, background: key % 2 ? CREAM : color }} />
      ))}
    </span>
  );
}

export function Mine({ name, trade, width, scale }: { name: string; trade: string; width: number; scale: number }) {
  const px = (value: number) => Math.round(value * scale);
  const fontSize = Math.min(px(92), Math.floor((width - px(36)) / name.length));
  return (
    <span style={{ display: "flex", flexDirection: "column", width, height: px(400), background: "#e9e1cf", color: INK }}>
      <span style={{ display: "flex", height: px(12), background: "#8a5f3c" }} />
      <span style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "center", fontFamily: "Jua", fontSize: px(22) }}>내 간판</span>
      <span className="sign" style={{ display: "flex", alignItems: "center", justifyContent: "center", height: px(132), background: "#fffdf4", color: "#b83722", fontFamily: "Black Han Sans", fontSize, boxShadow: `0 0 ${px(46)}px ${px(16)}px #ffe9a8` }}>
        {name}
      </span>
      <span style={{ display: "flex", alignItems: "center", justifyContent: "center", height: px(42), fontFamily: "Do Hyeon", fontSize: px(23) }}>{trade}</span>
      <span style={{ display: "flex", height: px(148), margin: `0 ${px(18)}px`, border: `${px(5)}px solid #8a5f3c`, borderBottom: "none", background: "#fff3cf" }}>
        <span style={{ display: "flex", flex: 1 }} />
        <span style={{ display: "flex", flex: 1, borderLeft: `${px(4)}px solid #8a5f3c` }} />
        <span style={{ display: "flex", alignItems: "center", width: px(72), background: "#a87448" }}>
          <span style={{ width: px(5), height: px(40), marginLeft: px(9), background: "#ffe08a" }} />
        </span>
      </span>
    </span>
  );
}
