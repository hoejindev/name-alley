import type { Metadata } from "next";
import { AlleyView } from "@/components/AlleyView";
import { findSaved, savedAlleys } from "@/lib/server.ts";
import { preview } from "@/lib/preview.ts";

const FIRST_NAME = "온유";

export const metadata: Metadata = preview(
  FIRST_NAME,
  "이름 골목",
  "간판 맡기기 전에, 그 이름이 이미 걸린 골목을 걸어 보세요.",
);

export default function Home() {
  return <AlleyView name={FIRST_NAME} alley={findSaved(FIRST_NAME) ?? null} examples={savedAlleys.map((alley) => alley.name)} />;
}
