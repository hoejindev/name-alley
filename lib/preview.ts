import type { Metadata } from "next";

/** 링크를 보냈을 때 뜨는 제목과 그림 */
export function preview(name: string, title: string, description: string): Pick<Metadata, "openGraph" | "twitter"> {
  const image = { url: `/api/picture?name=${encodeURIComponent(name)}`, width: 1200, height: 630, alt: `${name} 골목 그림` };
  return {
    openGraph: { type: "website", locale: "ko_KR", siteName: "이름 골목", title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
