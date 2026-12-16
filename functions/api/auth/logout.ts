import type { PagesFunction } from "@cloudflare/workers-types";
import { parseCookies, sha256 } from "../../lib/helpers";

export const onRequestPost: PagesFunction = async ({ request, env }) => {
  const token = parseCookies(request.headers.get("Cookie"))["prado_session"];
  if (token) {
    await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256(token)).run().catch(() => {});
  }
  return Response.json({ ok: true }, {
    headers: { "Set-Cookie": "prado_session=; Path=/; HttpOnly; Max-Age=0; SameSite=Strict" },
  });
};
