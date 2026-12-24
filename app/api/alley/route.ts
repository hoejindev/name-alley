import { failure, findSaved, loadAlley, SHARED_CACHE, tooFast } from "@/lib/server.ts";
import { normalizeName } from "@/lib/signs.ts";

export async function GET(request: Request) {
  const name = normalizeName(new URL(request.url).searchParams.get("name") ?? "");
  if (!name) return Response.json({ error: "invalid" }, { status: 400 });
  const refused = findSaved(name) ? null : tooFast(request);
  if (refused) return refused;
  try {
    return Response.json(await loadAlley(name), { headers: SHARED_CACHE });
  } catch (error) {
    return failure(error);
  }
}
