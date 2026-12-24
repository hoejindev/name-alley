import { failure, loadDetail, SHARED_CACHE, tooFast } from "@/lib/server.ts";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id") ?? "";
  if (!UUID.test(id)) return Response.json({ error: "invalid" }, { status: 400 });
  const refused = tooFast(request);
  if (refused) return refused;
  try {
    const detail = await loadDetail(id);
    if (!detail) return Response.json({ error: "missing" }, { status: 404 });
    return Response.json(detail, { headers: SHARED_CACHE });
  } catch (error) {
    return failure(error);
  }
}
