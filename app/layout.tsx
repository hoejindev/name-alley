import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource/black-han-sans/400.css";
import "@fontsource/do-hyeon/400.css";
import "@fontsource/gowun-dodum/400.css";
import "@fontsource/jua/400.css";
import "@fontsource/song-myung/400.css";
import { SITE } from "@/lib/links.ts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "이름 골목",
  description: "간판 맡기기 전에, 그 이름이 이미 걸린 골목을 걸어 보세요.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
