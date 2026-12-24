import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { ShopIcon } from "@/components/ShopIcon";
import { boardOf, countFitting, shopSize, variedFirst } from "./look.ts";
import { countTrades, type Alley, type Sign } from "./signs.ts";
import { signText, weekLabel } from "./text.ts";

const FONTS = [
  { name: "Black Han Sans", file: "black-han-sans" },
  { name: "Do Hyeon", file: "do-hyeon" },
  { name: "Jua", file: "jua" },
  { name: "Song Myung", file: "song-myung" },
];

let fonts: Promise<{ name: string; data: Buffer; weight: 400 }[]> | undefined;
function loadFonts() {
  fonts ??= Promise.all(
    FONTS.flatMap(({ name, file }) =>
      ["korean", "latin"].map(async (part) => ({
        name,
        weight: 400 as const,
        data: await readFile(join(process.cwd(), "node_modules/@fontsource", file, "files", `${file}-${part}-400-normal.woff`)),
      })),
    ),
  );
  fonts.catch(() => (fonts = undefined));
  return fonts;
}

/** share: 링크를 보낼 때 뜨는 그림, save: 간판 업체에 보낼 그림 */
export const PICTURES = {
  share: { width: 1200, height: 630, mine: 1, near: 0.95, tall: 0.98, title: 54, text: 30 },
  save: { width: 1200, height: 900, mine: 1.42, near: 0.98, tall: 1.45, title: 76, text: 38 },
} as const;

const INK = "#1b2327";
const CREAM = "#f6ecd6";
const LIT = "#ffd98a";
const GLASS = "#54717c";

type Shop = { sign: Sign; text: string; width: number; fontSize: number };

/** 가운데의 내 가게 양옆으로 번갈아 세운다. 안쪽 가게가 앞 순서다. */
function placeBeside(shops: Shop[], room: number, scale: number): [Shop[], Shop[]] {
  const side = (rest: number) => {
    const list = shops.filter((_, index) => index % 2 === rest);
    return list.slice(0, countFitting(list.map((shop) => shop.width * scale), room));
  };
  return [side(0).reverse(), side(1)];
}

export async function drawPicture(alley: Alley, kind: keyof typeof PICTURES, trade: string, headers: HeadersInit) {
  const look = PICTURES[kind];
  const { name, signs } = alley;
  const ordered = variedFirst(signs);
  const mineWidth = Math.round((name.length > 6 ? 430 : 340) * look.mine);
  const shops = ordered.map((sign) => ({ sign, text: signText(sign.name), ...shopSize(signText(sign.name)) }));
  const [left, right] = placeBeside(shops, (look.width - mineWidth) / 2, look.near);
  const shown = left.length + right.length;
  const near = (shop: Shop) => (
    <Neighbor key={shop.sign.id} shop={shop} index={ordered.indexOf(shop.sign)} scale={look.near} tall={look.tall} />
  );

  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", position: "relative", width: "100%", height: "100%", backgroundImage: "linear-gradient(#17263a 0%, #2c4a5c 48%, #c9825a 100%)", color: CREAM }}>
        <Skyline height={look.height} />
        <div style={{ position: "absolute", top: 44, right: 60, width: look.title * 1.3, height: look.title * 1.3, borderRadius: 999, background: "#f7e3ae" }} />
        <div style={{ display: "flex", flexDirection: "column", padding: "34px 40px 0" }}>
          <div style={{ display: "flex", fontFamily: "Black Han Sans", fontSize: look.title }}>{name} 골목</div>
          <div style={{ display: "flex", marginTop: 6, fontFamily: "Song Myung", fontSize: look.text }}>
            {signs.length > 0 ? `AI 답변에서 ${countTrades(signs)}개 업종의 간판을 확인했어요` : "아직 같은 이름의 간판이 없는 골목이에요"}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "flex-end", position: "relative" }}>
            <div style={{ display: "flex", flex: 1, alignItems: "flex-end", justifyContent: "flex-end" }}>{left.length > 0 ? left.map(near) : <Garden />}</div>
            <div style={{ width: mineWidth }} />
            <div style={{ display: "flex", flex: 1, alignItems: "flex-end" }}>{right.length > 0 ? right.map(near) : <Garden />}</div>
            {/* 불빛이 양옆 건물 위로 번지도록 내 가게를 마지막에 그린다. */}
            <div style={{ display: "flex", position: "absolute", left: (look.width - mineWidth) / 2, bottom: 0 }}>
              <Mine name={name} trade={trade} width={mineWidth} scale={look.mine} />
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", padding: "15px 40px", background: INK, fontFamily: "Do Hyeon", fontSize: 22 }}>
            <span>출처: GenRank.com, {weekLabel(alley.weekStart)}</span>
            <span>{shown < signs.length ? `확인된 간판 ${signs.length}개 중 ${shown}개` : "이름 골목"}</span>
          </div>
        </div>
      </div>
    ),
    { width: look.width, height: look.height, fonts: await loadFonts(), headers: headers as Record<string, string> },
  );
}

/** 뒤쪽에 멀리 보이는 건물. 데이터가 아니라 배경이다. */
function Skyline({ height }: { height: number }) {
  const blocks = [120, 90, 150, 70, 130, 100, 160, 80, 140, 100, 60];
  return (
    <div style={{ display: "flex", position: "absolute", left: 0, right: 0, bottom: 50, alignItems: "flex-end" }}>
      {blocks.map((width, index) => (
        <div key={index} style={{ display: "flex", flex: width, height: height * (0.42 + ((index * 7) % 5) * 0.045), background: index % 2 ? "#2b4351" : "#263c4a" }} />
      ))}
    </div>
  );
}

function Garden() {
  const bushes = [54, 78, 60, 88, 66];
  return (
    <div style={{ display: "flex", flex: 1, alignItems: "flex-end", justifyContent: "space-around", height: 130, borderBottom: "26px solid #55625c" }}>
      {bushes.map((size, index) => (
        <div key={index} style={{ width: size, height: size, borderRadius: "999px 999px 0 0", background: index % 2 ? "#3f6454" : "#34584a" }} />
      ))}
    </div>
  );
}

const TALL = [330, 268, 300, 350, 285, 312];

function Neighbor({ shop, index, scale, tall }: { shop: Shop; index: number; scale: number; tall: number }) {
  const px = (value: number) => Math.round(value * scale);
  const { sign, text } = shop;
  const board = boardOf(sign, index);
  const concept = index % 3;
  const wall = ["#2d3a41", ["#a2523c", "#8c4a3b"][index % 2], ["#c9c3b6", "#b5b9b4"][index % 2]][concept];
  const icon = <ShopIcon category={sign.categoryKey} size={px(46)} />;
  return (
    <div style={{ display: "flex", flexDirection: "column", flexGrow: 1, width: px(shop.width), height: Math.round(TALL[index % TALL.length] * tall), background: wall }}>
      {concept === 0 && <GlassFloors px={px} />}
      {concept === 1 && <BrickFloors px={px} />}
      {concept === 2 && <ConcreteFloors px={px} />}
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", alignContent: "center", justifyContent: "center", minHeight: px(58), margin: `0 ${px(concept === 0 ? 0 : 9)}px`, padding: px(6), background: board.background, color: board.color, fontFamily: board.font, fontSize: px(shop.fontSize), lineHeight: 1.1, textAlign: "center", wordBreak: "keep-all" }}>
        {text}
      </div>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: px(26), color: concept === 2 ? INK : CREAM, fontFamily: "Do Hyeon", fontSize: px(15) }}>
        {shorten(sign.categoryName, shop.width)}
      </div>
      {concept === 1 && <Awning px={px} color={board.background === "#f4ecd6" || board.background === "#fffaf0" ? "#1f4a3c" : board.background} />}
      <div style={{ display: "flex", height: px(concept === 0 ? 108 : 94), margin: `0 ${px(concept === 0 ? 5 : 12)}px`, border: `${px(4)}px solid ${concept === 2 ? "#8a5f3c" : INK}`, borderBottom: "none", background: LIT }}>
        <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "center" }}>{icon}</div>
        <div style={{ display: "flex", alignItems: "center", width: px(44), borderLeft: `${px(4)}px solid ${concept === 2 ? "#8a5f3c" : INK}`, background: concept === 0 ? "#ffe7b3" : concept === 1 ? "#4a2d22" : "#a87448" }}>
          <div style={{ width: px(4), height: px(24), marginLeft: px(5), background: concept === 0 ? INK : "#f0d28a" }} />
        </div>
      </div>
    </div>
  );
}

type Floors = { px: (value: number) => number };

/** 유리 건물: 층마다 유리창이 이어진다. */
function GlassFloors({ px }: Floors) {
  return (
    <div style={{ display: "flex", flex: 1, flexDirection: "column", overflow: "hidden", padding: `${px(8)}px ${px(5)}px` }}>
      {[0, 1, 2, 3].map((row) => (
        <div key={row} style={{ display: "flex", flex: 1, marginBottom: px(5) }}>
          {[0, 1, 2, 3].map((column) => (
            <div key={column} style={{ display: "flex", flex: 1, marginLeft: column ? px(4) : 0, background: (row * 3 + column * 5) % 7 === 1 ? LIT : (row + column) % 2 ? GLASS : "#466069" }} />
          ))}
        </div>
      ))}
    </div>
  );
}

/** 벽돌 건물: 둥근 창과 돌림띠 */
function BrickFloors({ px }: Floors) {
  return (
    <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "space-around", padding: `0 ${px(12)}px`, borderTop: `${px(9)}px solid #d8b48c` }}>
      {[0, 1, 2].map((key) => (
        <div key={key} style={{ width: px(32), height: px(56), border: `${px(3)}px solid #e3c4a0`, borderRadius: `${px(16)}px ${px(16)}px 0 0`, background: key === 1 ? LIT : "#39474c" }} />
      ))}
    </div>
  );
}

/** 콘크리트와 나무 건물: 큰 창 하나와 나무 살, 옥상 화분 */
function ConcreteFloors({ px }: Floors) {
  return (
    <div style={{ display: "flex", flex: 1, flexDirection: "column" }}>
      <div style={{ display: "flex", alignItems: "flex-end", height: px(16), padding: `0 ${px(10)}px`, background: "#7d837d" }}>
        {[0, 1, 2, 3].map((key) => (
          <div key={key} style={{ width: px(22), height: px(12), marginRight: px(4), borderRadius: `${px(12)}px ${px(12)}px 0 0`, background: "#3f6454" }} />
        ))}
      </div>
      <div style={{ display: "flex", flex: 1, padding: `${px(14)}px ${px(12)}px` }}>
        <div style={{ display: "flex", flex: 2, flexDirection: "column", border: `${px(4)}px solid ${INK}`, background: LIT }}>
          <div style={{ display: "flex", flex: 1, borderBottom: `${px(4)}px solid ${INK}` }} />
          <div style={{ display: "flex", flex: 2 }} />
        </div>
        <div style={{ display: "flex", flex: 1, justifyContent: "space-between", marginLeft: px(8) }}>
          {[0, 1, 2, 3, 4].map((key) => (
            <div key={key} style={{ width: px(6), background: "#96683f" }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function Awning({ px, color }: Floors & { color: string }) {
  return (
    <div style={{ display: "flex", height: px(16), margin: `0 ${px(6)}px` }}>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((key) => (
        <div key={key} style={{ display: "flex", flex: 1, borderRadius: `0 0 ${px(8)}px ${px(8)}px`, background: key % 2 ? CREAM : color }} />
      ))}
    </div>
  );
}

function Mine({ name, trade, width, scale }: { name: string; trade: string; width: number; scale: number }) {
  const px = (value: number) => Math.round(value * scale);
  const fontSize = Math.min(px(92), Math.floor((width - px(36)) / name.length));
  return (
    <div style={{ display: "flex", flexDirection: "column", width, height: px(400), background: "#e9e1cf", color: INK }}>
      <div style={{ display: "flex", height: px(12), background: "#8a5f3c" }} />
      <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "center", fontFamily: "Jua", fontSize: px(22) }}>내 간판</div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: px(132), background: "#fffdf4", color: "#b83722", fontFamily: "Black Han Sans", fontSize, boxShadow: `0 0 ${px(46)}px ${px(16)}px #ffe9a8` }}>
        {name}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: px(42), fontFamily: "Do Hyeon", fontSize: px(23) }}>{trade}</div>
      <div style={{ display: "flex", height: px(148), margin: `0 ${px(18)}px`, border: `${px(5)}px solid #8a5f3c`, borderBottom: "none", background: "#fff3cf" }}>
        <div style={{ display: "flex", flex: 1 }} />
        <div style={{ display: "flex", flex: 1, borderLeft: `${px(4)}px solid #8a5f3c` }} />
        <div style={{ display: "flex", alignItems: "center", width: px(72), background: "#a87448" }}>
          <div style={{ width: px(5), height: px(40), marginLeft: px(9), background: "#ffe08a" }} />
        </div>
      </div>
    </div>
  );
}

/** 건물 너비를 넘는 업종 이름은 줄인다. */
function shorten(text: string, width: number): string {
  const max = Math.floor((width - 8) / 13);
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}
