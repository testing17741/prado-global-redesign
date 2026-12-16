import type { PagesFunction } from "@cloudflare/workers-types";
import { isValidToken } from "./auth";

type Env = { DB: D1Database; ADMIN_PASSWORD?: string };

function authorized(request: Request, password: string) {
  return isValidToken(request.headers.get("X-Admin-Token"), password);
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const password = env.ADMIN_PASSWORD || "prado2026";
  if (!authorized(request, password)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const [leads, orders] = await Promise.all([
      env.DB.prepare("SELECT * FROM leads ORDER BY created_at DESC").all(),
      env.DB.prepare("SELECT * FROM orders ORDER BY created_at DESC").all(),
    ]);
    return Response.json({
      leads: leads.results.map((r: any) => ({
        ...r,
        status: r.status,
        source: r.source,
      })),
      orders: orders.results.map((r: any) => ({
        ...r,
        items: typeof r.items === "string" ? JSON.parse(r.items) : r.items,
      })),
    });
  } catch (e: any) {
    return Response.json({ error: e.message }, { status: 500 });
  }
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const password = env.ADMIN_PASSWORD || "prado2026";
  if (!authorized(request, password)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { type, id, status } = await request.json<any>();
    const table = type === "lead" ? "leads" : "orders";
    if (!["leads", "orders"].includes(table)) {
      return Response.json({ error: "Invalid type" }, { status: 400 });
    }
    await env.DB.prepare(`UPDATE ${table} SET status = ? WHERE id = ?`).bind(status, id).run();
    return Response.json({ ok: true });
  } catch (e: any) {
    return Response.json({ error: e.message }, { status: 500 });
  }
};
