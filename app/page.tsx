import { AlleyView } from "@/components/AlleyView";
import { findSaved, savedAlleys } from "@/lib/server.ts";

const FIRST_NAME = "온유";

export default function Home() {
  return <AlleyView name={FIRST_NAME} alley={findSaved(FIRST_NAME) ?? null} examples={savedAlleys.map((alley) => alley.name)} />;
}
