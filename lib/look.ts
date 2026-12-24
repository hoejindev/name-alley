/** 화면과 저장용 그림이 함께 쓰는 간판과 건물의 모양 */
import type { Sign } from "./signs.ts";

const WALLS = ["#d9c9a3", "#a9bfae", "#d98f6c", "#c7b7b0", "#8fae9f", "#e0b04f", "#b9a58a", "#cfd3bd", "#c97b63"];
export const HEIGHTS = [318, 272, 352, 296, 336, 262];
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

export function wallOf(index: number) {
  return WALLS[(index * 2 + 3) % WALLS.length];
}

export function shopSize(text: string) {
  const fontSize = text.length > 14 ? 18 : text.length > 8 ? 22 : 25;
  // 띄어쓰기 없는 가장 긴 말이 한 줄에 들어가는 너비
  const longest = Math.max(...text.split(" ").map((word) => word.length));
  return { fontSize, width: Math.max(158, Math.min(206, text.length * 17 + 46), longest * fontSize + 40) };
}

/** 자리가 모자란 그림에서 여러 업종이 보이도록, 업종마다 하나씩을 앞에 둔다. */
export function variedFirst(signs: Sign[]): Sign[] {
  const isFirst = (sign: Sign, index: number) => signs.findIndex((other) => other.categoryKey === sign.categoryKey) === index;
  return [...signs.filter(isFirst), ...signs.filter((sign, index) => !isFirst(sign, index))];
}

/** 정한 너비 안에 온전히 들어가는 앞쪽 간판의 수 */
export function countFitting(widths: number[], room: number): number {
  let used = 0;
  const over = widths.findIndex((width) => (used += width) > room);
  return over === -1 ? widths.length : over;
}
