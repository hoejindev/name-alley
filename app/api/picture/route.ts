import { drawPicture } from "@/lib/picture.tsx";
import { failure, findSaved, loadAlley, SHARED_CACHE, tooFast } from "@/lib/server.ts";
import { normalizeName } from "@/lib/signs.ts";
import { TRADES } from "@/lib/trades.ts";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const name = normalizeName(query.get("name") ?? "");
  if (!name) return Response.json({ error: "invalid" }, { status: 400 });
  const trade = TRADES.find((item) => item.label === query.get("trade"))?.label ?? "내 가게";
  const refused = findSaved(name) ? null : tooFast(request);
  if (refused) return refused;
  try {
    return await drawPicture(await loadAlley(name), query.get("kind") === "save" ? "save" : "share", trade, SHARED_CACHE);
  } catch (error) {
    return failure(error);
  }
}
