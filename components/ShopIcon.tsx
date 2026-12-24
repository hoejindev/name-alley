import type { ReactNode } from "react";

/** 창문에 붙는 업종 그림. 위에서부터 분류 키에 들어 있는 말과 맞춰 본다. */
const ICONS: [RegExp, ReactNode][] = [
  [/oriental/, <><path d="M6 8h40v38H6z" /><path d="M6 20h40M6 33h40M19 8v38M33 8v38" stroke="#fbe3a0" strokeWidth="3" /></>],
  [/nails/, <path key="i" d="M20 26h12v22H20zM22 6h8v20h-8z" />],
  [/lashes/, <path key="i" d="M6 30q20-22 40 0M12 22l-5-7M26 18v-9M40 22l5-7" fill="none" stroke="#2a2a24" strokeWidth="4" />],
  [/hair|barber/, <path key="i" d="M8 12h36v8H8zM11 20h3v18h-3zM17 20h3v18h-3zM23 20h3v18h-3zM29 20h3v18h-3zM35 20h3v18h-3z" />],
  [/pets/, <><circle cx="14" cy="20" r="5" /><circle cx="26" cy="13" r="5" /><circle cx="38" cy="20" r="5" /><path d="M26 23q14 10 9 18-9 6-18 0-5-8 9-18z" /></>],
  [/funeral/, <path key="i" d="M26 4 38 24H31l9 14H12l9-14H14zM23 38h6v10h-6z" />],
  [/-spa|bathhouses|skincare/, <path key="i" d="M8 34h36v6H8zM14 25h24v6H14zM19 16h14v6H19z" />],
  [/care|postpartum/, <path key="i" d="M26 45 8 27a10 10 0 0 1 18-12 10 10 0 0 1 18 12z" />],
  [/campsites/, <><path d="M26 8 48 45H4z" /><path d="m26 25 9 20H17z" fill="#fbe3a0" /></>],
  [/dining|restaurant|catering|cafes|food/, <path key="i" d="M6 24h40q-2 20-20 20T6 24zM16 6h4v14h-4zM30 6h4v14h-4z" />],
  [/florists|landscaping|tree/, <><circle cx="26" cy="12" r="7" /><circle cx="16" cy="20" r="7" /><circle cx="36" cy="20" r="7" /><path d="M24 24h4v22h-4z" /></>],
  [/fitness|sports/, <path key="i" d="M4 18h7v18H4zM13 13h6v28h-6zM19 24h14v6H19zM33 13h6v28h-6zM41 18h7v18h-7z" />],
  [/education|study/, <path key="i" d="M6 10q12-3 19 4v30q-7-6-19-4zM46 10q-12-3-19 4v30q7-6 19-4z" />],
  [/accommodations|realestate/, <path key="i" d="M4 12h5v16h38v16h-5v-7H9v7H4zM13 18h12v8H13z" />],
  [/legal|professional|workspaces/, <path key="i" d="M6 32h40v5H6zM10 37h4v11h-4zM38 37h4v11h-4zM16 14h20v14H16z" />],
  [/auto|travel|logistics/, <><path d="M5 26l7-12h28l7 12v12H5z" /><circle cx="15" cy="39" r="6" /><circle cx="37" cy="39" r="6" /></>],
  [/home/, <path key="i" d="M26 6 48 26h-6v20H10V26H4z" />],
  [/health/, <path key="i" d="M20 8h12v12h12v12H32v12H20V32H8V20h12z" />],
];
const DEFAULT = <path d="M6 10h40l3 12H3zM8 25h36v20H8z" />;

export function ShopIcon({ category, size }: { category: string; size?: number }) {
  return (
    <svg viewBox="0 0 52 52" width={size} height={size} fill="#2a2a24" aria-hidden="true">
      {ICONS.find(([words]) => words.test(category))?.[1] ?? DEFAULT}
    </svg>
  );
}
