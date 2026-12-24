import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { ShopIcon } from "@/components/ShopIcon";
import { boardOf, countFitting, HEIGHTS, shopSize, variedFirst, wallOf } from "./look.ts";
import { countTrades, type Alley } from "./signs.ts";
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
  share: { width: 1200, height: 630, scale: 1.12 },
  save: { width: 1200, height: 900, scale: 1.8 },
} as const;

const PADDING = 30;

export async function drawPicture(alley: Alley, kind: keyof typeof PICTURES, trade: string, headers: HeadersInit) {
  const { width, height, scale } = PICTURES[kind];
  const { name, signs } = alley;
  const mineFont = name.length > 7 ? 26 : name.length > 5 ? 30 : 38;
  const mineWidth = Math.max(180, name.length * mineFont + 44);
  const shops = variedFirst(signs).map((sign) => ({ sign, text: signText(sign.name), ...shopSize(signText(sign.name)) }));
  const count = countFitting(
    shops.map((shop) => shop.width),
    (width - PADDING * 2) / scale - mineWidth,
  );
  const px = (value: number) => Math.round(value * scale);

  const front = (icon: React.ReactNode, glass: string) => (
    <div style={{ display: "flex", alignItems: "flex-end", width: "100%", height: px(112), padding: `0 ${px(12)}px` }}>
      <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "center", height: px(84), marginBottom: px(22), marginRight: px(7), background: glass, border: `${px(4)}px solid #2a2a24` }}>
        <div style={{ display: "flex", width: px(50), height: px(50) }}>{icon}</div>
      </div>
      <div style={{ display: "flex", width: px(42), height: px(108), background: "#3b2d22", border: `${px(4)}px solid #2a2a24`, borderBottom: "none" }} />
    </div>
  );
  const windows = (
    <div style={{ display: "flex", flex: 1, alignItems: "flex-start", justifyContent: "space-around", width: "100%", padding: `${px(18)}px ${px(14)}px 0` }}>
      {[0, 1].map((key) => (
        <div key={key} style={{ width: px(30), height: px(40), background: "#33423c" }} />
      ))}
    </div>
  );
  const label = (text: string) => (
    <div style={{ display: "flex", height: px(26), alignItems: "center", fontFamily: "Do Hyeon", fontSize: px(14) }}>{text}</div>
  );

  const roof = `${px(8)}px solid #a8844f`;
  const fence = <div style={{ display: "flex", flex: 1, height: px(96), background: "#8a7a5c" }} />;

  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", background: "#e9b872", color: "#1d2a26" }}>
        <div style={{ display: "flex", flexDirection: "column", padding: `${PADDING + 6}px ${PADDING}px 0` }}>
          <div style={{ display: "flex", fontFamily: "Black Han Sans", fontSize: kind === "save" ? 68 : 50 }}>{name} 골목</div>
          <div style={{ display: "flex", marginTop: 8, fontFamily: "Song Myung", fontSize: kind === "save" ? 38 : 32 }}>
            {signs.length > 0 ? `AI 답변에서 ${countTrades(signs)}개 업종의 간판을 확인했어요` : "아직 같은 이름의 간판이 없는 골목이에요"}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "flex-end", padding: `0 ${PADDING}px` }}>
            {shops.slice(0, count).map(({ sign, text, width: shopWidth, fontSize }, index) => {
              const board = boardOf(sign, index);
              return (
                <div key={sign.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", width: px(shopWidth), height: px(HEIGHTS[index % HEIGHTS.length]), background: wallOf(index), borderTop: roof }}>
                  {windows}
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", alignContent: "center", justifyContent: "center", width: px(shopWidth - 18), minHeight: px(62), padding: `${px(6)}px`, background: board.background, color: board.color, fontFamily: board.font, fontSize: px(fontSize), lineHeight: 1.1, textAlign: "center", wordBreak: "keep-all" }}>
                    {text}
                  </div>
                  {label(shorten(sign.categoryName, shopWidth))}
                  {front(<ShopIcon category={sign.categoryKey} size={px(50)} />, "#fbe3a0")}
                </div>
              );
            })}
            {count === 0 && fence}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", width: px(mineWidth), height: px(290), background: "#e8dcc0", borderTop: roof }}>
              <div style={{ display: "flex", marginBottom: px(12), fontFamily: "Jua", fontSize: px(17) }}>내 간판</div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: px(mineWidth - 10), minHeight: px(76), background: "#fffdf4", color: "#b83722", fontFamily: "Black Han Sans", fontSize: px(mineFont), boxShadow: `0 0 ${px(26)}px ${px(8)}px #fff2b8` }}>
                {name}
              </div>
              {label(trade)}
              {front(null, "#ffffff")}
            </div>
            {fence}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", padding: `14px ${PADDING}px`, background: "#2b3a35", color: "#efe6d2", fontFamily: "Do Hyeon", fontSize: 22 }}>
            <span>출처: GenRank.com, {weekLabel(alley.weekStart)}</span>
            <span>{count < signs.length ? `확인된 간판 ${signs.length}개 중 ${count}개` : "이름 골목"}</span>
          </div>
        </div>
      </div>
    ),
    { width, height, fonts: await loadFonts(), headers: headers as Record<string, string> },
  );
}

/** 건물 너비를 넘는 업종 이름은 줄인다. */
function shorten(text: string, width: number): string {
  const max = Math.floor((width - 8) / 13);
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}
