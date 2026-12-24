import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { CREAM, Garden, INK, Mine, Neighbor, Skyline } from "@/components/Building";
import { countFitting, HEIGHTS, shopSize, variedFirst } from "./look.ts";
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
  const near = (shop: Shop) => {
    const index = ordered.indexOf(shop.sign);
    const height = Math.round(HEIGHTS[index % HEIGHTS.length] * look.tall);
    return <Neighbor key={shop.sign.id} {...shop} index={index} trade={shorten(shop.sign.categoryName, shop.width)} height={height} scale={look.near} />;
  };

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

/** 건물 너비를 넘는 업종 이름은 줄인다. */
function shorten(text: string, width: number): string {
  const max = Math.floor((width - 8) / 13);
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}
